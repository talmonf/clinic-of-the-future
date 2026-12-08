"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/audit";
import { getDb, isDbUnavailable } from "@/lib/db";
import { tasks } from "@/lib/db/schema";
import { textValue } from "@/lib/format";
import { go, rethrow } from "@/lib/go";
import { isTaskStatus, optionalId } from "@/lib/options";
import { requireUser } from "@/lib/session";

function bail(path: string, error: unknown): never {
  rethrow(error);
  if (isDbUnavailable(error)) go(path, { error: "unavailable" });
  go(path, { error: "generic" });
}

function day(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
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
  if (!title || !isTaskStatus(status)) go(path, { error: "invalid" });
  const values = {
    title,
    details: textValue(formData, "details"),
    status,
    ownerName: textValue(formData, "ownerName"),
    dueOn: day(textValue(formData, "dueOn")),
    documentId: optionalId(textValue(formData, "documentId")),
    meetingId: optionalId(textValue(formData, "meetingId")),
    updatedAt: new Date(),
  };
  try {
    const db = getDb();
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
      const [row] = await db.insert(tasks).values(values).returning({ id: tasks.id });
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
    await db.update(tasks).set({ status, updatedAt: new Date() }).where(eq(tasks.id, id));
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
