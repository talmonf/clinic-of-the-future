"use server";

import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/audit";
import { getDb, isDbUnavailable } from "@/lib/db";
import { contacts, tasks } from "@/lib/db/schema";
import { isoDay, textValue } from "@/lib/format";
import { go, rethrow } from "@/lib/go";
import { isDocumentAction, isTaskPriority, isTaskStatus, optionalId } from "@/lib/options";
import { requireUser } from "@/lib/session";
import { nextTaskPositions } from "@/lib/task-position";

function taskPercent(status: string, raw: string) {
  if (status !== "in_progress" || !raw) return null;
  if (!/^\d{1,3}$/.test(raw)) return "invalid" as const;
  const value = Number(raw);
  if (value > 100) return "invalid" as const;
  return value;
}

function bail(path: string, error: unknown): never {
  rethrow(error);
  if (isDbUnavailable(error)) go(path, { error: "unavailable" });
  go(path, { error: "generic" });
}

function meetingReturn(value: string) {
  const id = value.startsWith("/admin/meetings/") ? optionalId(value.slice("/admin/meetings/".length)) : null;
  return id ? `/admin/meetings/${id}` : null;
}

export async function saveTask(formData: FormData) {
  const user = await requireUser();
  const id = optionalId(textValue(formData, "id"));
  const returnTo = meetingReturn(textValue(formData, "returnTo"));
  const path = id ? `/admin/tasks/${id}` : (returnTo ?? "/admin/tasks/new");
  const title = textValue(formData, "title");
  const status = textValue(formData, "status") || "open";
  const priority = textValue(formData, "priority");
  const documentId = optionalId(textValue(formData, "documentId"));
  const documentAction = textValue(formData, "documentAction");
  if (!title || !isTaskStatus(status)) go(path, { error: "invalid" });
  const percentComplete = taskPercent(status, textValue(formData, "percentComplete"));
  if (percentComplete === "invalid") go(path, { error: "invalid" });
  if (priority && !isTaskPriority(priority)) go(path, { error: "invalid" });
  if (documentAction && !isDocumentAction(documentAction)) go(path, { error: "invalid" });
  if (documentId && !documentAction) go(path, { error: "invalid" });
  const assigneeContactId = optionalId(textValue(formData, "assigneeContactId"));
  try {
    const db = getDb();
    let ownerName = "";
    if (assigneeContactId) {
      const [contact] = await db
        .select({ name: contacts.name })
        .from(contacts)
        .where(eq(contacts.id, assigneeContactId))
        .limit(1);
      if (!contact) go(path, { error: "invalid" });
      ownerName = contact.name;
    }
    const values = {
      title,
      details: textValue(formData, "details"),
      status,
      percentComplete,
      ownerName,
      assigneeContactId,
      dueOn: isoDay(textValue(formData, "dueOn")),
      priority: isTaskPriority(priority) ? priority : null,
      documentAction: documentId && isDocumentAction(documentAction) ? documentAction : null,
      documentId,
      meetingId: optionalId(textValue(formData, "meetingId")),
      updatedAt: new Date(),
    };
    if (id) {
      await db.update(tasks).set(values).where(eq(tasks.id, id));
      await recordAudit({
        actorEmail: user.email,
        action: "task.update",
        entityType: "task",
        entityId: id,
        summary: title,
      });
    } else {
      const [position] = await nextTaskPositions(db, 1);
      const [row] = await db
        .insert(tasks)
        .values({ ...values, position: position ?? 0, createdBy: user.email, createdByName: user.name })
        .returning({ id: tasks.id });
      await recordAudit({
        actorEmail: user.email,
        action: "task.create",
        entityType: "task",
        entityId: row?.id,
        summary: title,
      });
      revalidatePath("/admin/tasks");
      if (returnTo) {
        revalidatePath(returnTo);
        go(returnTo, { notice: "created" });
      }
      if (row?.id) go(`/admin/tasks/${row.id}`, { notice: "created" });
      go("/admin/tasks", { notice: "created" });
    }
  } catch (error) {
    bail(path, error);
  }
  revalidatePath(path);
  revalidatePath("/admin/tasks");
  go(path, { notice: "saved" });
}

function taskListReturn(value: string) {
  if (!value.startsWith("/admin/tasks")) return "/admin/tasks";
  let url: URL;
  try {
    url = new URL(value, "http://local");
  } catch {
    return "/admin/tasks";
  }
  if (url.origin !== "http://local" || url.pathname !== "/admin/tasks") return "/admin/tasks";
  return `${url.pathname}${url.search}`;
}

function withFlag(path: string, key: "notice" | "error", value: string) {
  const url = new URL(path, "http://local");
  url.searchParams.set(key, value);
  const search = url.searchParams.toString();
  return search ? `${url.pathname}?${search}` : url.pathname;
}

export async function setTaskStatus(formData: FormData) {
  const user = await requireUser();
  const id = optionalId(textValue(formData, "id"));
  const status = textValue(formData, "status");
  const back = taskListReturn(textValue(formData, "returnTo"));
  const meetingId = optionalId(new URL(back, "http://local").searchParams.get("meeting") ?? "");
  if (!id || !isTaskStatus(status)) redirect(withFlag(back, "error", "invalid"));
  try {
    const db = getDb();
    await db
      .update(tasks)
      .set(status === "in_progress" ? { status, updatedAt: new Date() } : { status, percentComplete: null, updatedAt: new Date() })
      .where(eq(tasks.id, id));
    await recordAudit({
      actorEmail: user.email,
      action: "task.status",
      entityType: "task",
      entityId: id,
      summary: status,
    });
  } catch (error) {
    rethrow(error);
    if (isDbUnavailable(error)) redirect(withFlag(back, "error", "unavailable"));
    redirect(withFlag(back, "error", "generic"));
  }
  revalidatePath("/admin/tasks");
  if (meetingId) revalidatePath(`/admin/meetings/${meetingId}`);
  redirect(withFlag(back, "notice", "saved"));
}

export async function deleteTask(formData: FormData) {
  const user = await requireUser();
  const id = optionalId(textValue(formData, "id"));
  const back = taskListReturn(textValue(formData, "returnTo"));
  if (!id) redirect(withFlag(back, "error", "invalid"));
  let meetingId: string | null = null;
  try {
    const db = getDb();
    const [row] = await db
      .select({ title: tasks.title, meetingId: tasks.meetingId })
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);
    if (!row) redirect(withFlag(back, "error", "not_found"));
    meetingId = row.meetingId;
    await db.delete(tasks).where(eq(tasks.id, id));
    await recordAudit({
      actorEmail: user.email,
      action: "task.delete",
      entityType: "task",
      entityId: id,
      summary: row.title,
    });
  } catch (error) {
    rethrow(error);
    if (isDbUnavailable(error)) redirect(withFlag(back, "error", "unavailable"));
    redirect(withFlag(back, "error", "generic"));
  }
  revalidatePath("/admin/tasks");
  if (meetingId) revalidatePath(`/admin/meetings/${meetingId}`);
  redirect(withFlag(back, "notice", "deleted"));
}

export async function moveTask(id: string, target: { before?: string; after?: string }) {
  const user = await requireUser();
  const taskId = optionalId(id);
  const before = target.before ? optionalId(target.before) : null;
  const after = target.after ? optionalId(target.after) : null;
  if (!taskId || Number(Boolean(before)) + Number(Boolean(after)) !== 1) return false;
  try {
    const db = getDb();
    const all = await db
      .select({ id: tasks.id, title: tasks.title })
      .from(tasks)
      .orderBy(asc(tasks.position), asc(tasks.createdAt));
    const ids = all.map((row) => row.id);
    const from = ids.indexOf(taskId);
    const anchor = before ?? after;
    if (from < 0 || !anchor) return false;
    ids.splice(from, 1);
    let index = ids.indexOf(anchor);
    if (index < 0) return false;
    if (after) index += 1;
    ids.splice(index, 0, taskId);
    const unchanged = ids.every((value, place) => value === all[place]?.id);
    if (!unchanged) {
      for (const [position, rowId] of ids.entries()) {
        await db.update(tasks).set({ position: position + 1 }).where(eq(tasks.id, rowId));
      }
      const moved = all.find((row) => row.id === taskId);
      await recordAudit({
        actorEmail: user.email,
        action: "task.reorder",
        entityType: "task",
        entityId: taskId,
        summary: moved?.title ?? "",
      });
    }
  } catch (error) {
    rethrow(error);
    return false;
  }
  revalidatePath("/admin/tasks");
  return true;
}
