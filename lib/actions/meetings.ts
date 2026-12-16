"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/audit";
import { getDb, isDbUnavailable } from "@/lib/db";
import { contacts, meetingAttendees, meetings, tasks } from "@/lib/db/schema";
import { meetingDateArrived } from "@/lib/day-range";
import { joinMeetingOtherNames, meetingStartsAt, textValue } from "@/lib/format";
import { go, rethrow } from "@/lib/go";
import { meetingPrepDueOn, meetingPrepTaskDetails, meetingPrepTaskTitle } from "@/lib/meeting-prep-task";
import { isMeetingKind, optionalId, taskFormReturn } from "@/lib/options";
import { requireUser } from "@/lib/session";
import { nextTaskPositions } from "@/lib/task-position";
import {
  MAX_RECORDING_BYTES,
  assertRecordingStored,
  deleteRecordingObject,
  isMissingObject,
  newRecordingKey,
  isS3NotConfigured,
  presignRecordingPut,
  recordingContentType,
  recordingKeyForMeeting,
} from "@/lib/s3";

const TRANSCRIPT_EXTENSIONS = /\.(txt|md|vtt|srt)$/i;
const MAX_TRANSCRIPT_FILE_BYTES = 900_000;

function bail(path: string, error: unknown): never {
  rethrow(error);
  if (isDbUnavailable(error)) go(path, { error: "unavailable" });
  go(path, { error: "generic" });
}

export async function saveMeeting(formData: FormData) {
  const user = await requireUser();
  const id = optionalId(textValue(formData, "id"));
  const path = id ? `/admin/meetings/${id}` : "/admin/meetings/new";
  const title = textValue(formData, "title");
  const kind = textValue(formData, "kind");
  if (!title || !isMeetingKind(kind)) go(path, { error: "invalid" });
  const startsAt = meetingStartsAt(textValue(formData, "meetingDate"), textValue(formData, "meetingTime"));
  if (startsAt === "invalid") go(path, { error: "invalid" });
  const tookPlace = textValue(formData, "tookPlace") === "1";
  if (tookPlace && (!id || !startsAt || !meetingDateArrived(startsAt))) go(path, { error: "invalid" });
  const contactIds = [
    ...new Set(
      formData
        .getAll("contactId")
        .map((value) => optionalId(String(value)))
        .filter((value): value is string => Boolean(value)),
    ),
  ];
  const values = {
    title,
    kind,
    startsAt,
    documentId: optionalId(textValue(formData, "documentId")),
    agenda: textValue(formData, "agenda"),
    prepQuestions: textValue(formData, "prepQuestions"),
    discussion: textValue(formData, "discussion"),
    clarifications: textValue(formData, "clarifications"),
    gaps: textValue(formData, "gaps"),
    summary: textValue(formData, "summary"),
    detailedSummary: textValue(formData, "detailedSummary"),
    attendeesOther: joinMeetingOtherNames(formData.getAll("attendeesOther").map(String)).join("\n"),
    transcript: textValue(formData, "transcript"),
    updatedAt: new Date(),
  };

  let createdId: string | undefined;
  try {
    const db = getDb();
    if (contactIds.length) {
      const found = await db.select({ id: contacts.id }).from(contacts).where(inArray(contacts.id, contactIds));
      if (found.length !== contactIds.length) go(path, { error: "invalid" });
    }
    const replaceAttendees = async (meetingId: string) => {
      await db.delete(meetingAttendees).where(eq(meetingAttendees.meetingId, meetingId));
      if (contactIds.length) {
        await db.insert(meetingAttendees).values(contactIds.map((contactId) => ({ meetingId, contactId })));
      }
    };
    if (id) {
      await db
        .update(meetings)
        .set(tookPlace ? { ...values, reportedAt: new Date() } : values)
        .where(eq(meetings.id, id));
      await replaceAttendees(id);
      await recordAudit({
        actorEmail: user.email,
        action: tookPlace ? "meeting.report" : "meeting.update",
        entityType: "meeting",
        entityId: id,
        summary: title,
      });
    } else {
      const [row] = await db.insert(meetings).values(values).returning({ id: meetings.id });
      createdId = row?.id;
      if (createdId) {
        await replaceAttendees(createdId);
        const [position] = await nextTaskPositions(db, 1);
        await db.insert(tasks).values({
          title: meetingPrepTaskTitle(title),
          details: meetingPrepTaskDetails,
          meetingId: createdId,
          dueOn: meetingPrepDueOn(startsAt),
          position: position ?? 0,
          createdBy: user.email,
          createdByName: user.name,
        });
      }
      await recordAudit({
        actorEmail: user.email,
        action: "meeting.create",
        entityType: "meeting",
        entityId: createdId,
        summary: title,
      });
    }
  } catch (error) {
    bail(path, error);
  }
  revalidatePath("/admin/meetings");
  if (createdId) revalidatePath("/admin/tasks");
  if (id) revalidatePath(path);
  const back = createdId ? taskFormReturn(textValue(formData, "returnTo")) : null;
  if (back && createdId) {
    revalidatePath(back);
    go(back, { meeting: createdId, notice: "created" });
  }
  go("/admin/meetings", { notice: tookPlace ? "reported" : id ? "saved" : "created" });
}

export async function rescheduleMeeting(formData: FormData) {
  const user = await requireUser();
  const id = optionalId(textValue(formData, "id"));
  const path = "/admin/meetings";
  if (!id) go(path, { error: "invalid" });
  const startsAt = meetingStartsAt(textValue(formData, "meetingDate"), textValue(formData, "meetingTime"));
  if (!startsAt || startsAt === "invalid") go(path, { error: "invalid" });
  try {
    const db = getDb();
    const [meeting] = await db
      .select({ id: meetings.id, title: meetings.title, reportedAt: meetings.reportedAt })
      .from(meetings)
      .where(eq(meetings.id, id))
      .limit(1);
    if (!meeting) go(path, { error: "not_found" });
    if (meeting.reportedAt) go(path, { error: "invalid" });
    await db.update(meetings).set({ startsAt, updatedAt: new Date() }).where(eq(meetings.id, id));
    await recordAudit({
      actorEmail: user.email,
      action: "meeting.reschedule",
      entityType: "meeting",
      entityId: id,
      summary: meeting.title,
    });
  } catch (error) {
    bail(path, error);
  }
  revalidatePath(path);
  revalidatePath(`/admin/meetings/${id}`);
  go(path, { notice: "rescheduled" });
}

function wholeBytes(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const bytes = Number(value);
  if (!Number.isSafeInteger(bytes) || bytes < 1 || bytes > MAX_RECORDING_BYTES) return null;
  return bytes;
}

type PrepareUpload =
  | { error: string }
  | { url: string; key: string; contentType: string };

export async function prepareRecordingUpload(formData: FormData): Promise<PrepareUpload> {
  await requireUser();
  const meetingId = optionalId(textValue(formData, "meetingId"));
  const fileName = textValue(formData, "fileName");
  const bytes = wholeBytes(textValue(formData, "bytes"));
  const contentType = recordingContentType(fileName, textValue(formData, "contentType"));
  if (!meetingId) return { error: "invalid" };
  if (!fileName || !contentType) return { error: "file_type" };
  if (!bytes) return { error: "file_size" };
  try {
    const db = getDb();
    const [meeting] = await db.select({ id: meetings.id }).from(meetings).where(eq(meetings.id, meetingId)).limit(1);
    if (!meeting) return { error: "not_found" };
    const key = newRecordingKey(meetingId, fileName);
    const url = await presignRecordingPut(key, contentType);
    return { url, key, contentType };
  } catch (error) {
    rethrow(error);
    if (isS3NotConfigured(error)) return { error: "s3_unconfigured" };
    if (isDbUnavailable(error)) return { error: "unavailable" };
    console.error("recording prepare failed", error instanceof Error ? `${error.name}: ${error.message}` : "unknown");
    return { error: "upload_failed" };
  }
}

export async function confirmRecordingUpload(formData: FormData) {
  const user = await requireUser();
  const meetingId = optionalId(textValue(formData, "meetingId"));
  const path = meetingId ? `/admin/meetings/${meetingId}` : "/admin/meetings";
  const key = textValue(formData, "key");
  const fileName = textValue(formData, "fileName");
  const bytes = wholeBytes(textValue(formData, "bytes"));
  const contentType = recordingContentType(fileName, textValue(formData, "contentType"));
  if (!meetingId || !fileName || !bytes || !contentType || !recordingKeyForMeeting(meetingId, key)) {
    go(path, { error: "invalid" });
  }
  try {
    const db = getDb();
    const [meeting] = await db
      .select({ id: meetings.id, recordingKey: meetings.recordingKey })
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1);
    if (!meeting) go(path, { error: "not_found" });
    const stored = await assertRecordingStored(key, contentType, bytes);
    if (!stored) {
      console.error("recording confirm failed: object missing or does not match");
      go(path, { error: "upload_failed" });
    }
    await db
      .update(meetings)
      .set({
        recordingKey: key,
        recordingName: fileName,
        recordingType: contentType,
        recordingBytes: bytes,
        updatedAt: new Date(),
      })
      .where(eq(meetings.id, meetingId));
    const previous = meeting.recordingKey;
    if (previous && previous !== key) {
      try {
        await deleteRecordingObject(previous);
      } catch (error) {
        console.error("previous recording delete failed");
        if (!isS3NotConfigured(error) && !isMissingObject(error)) {
          console.error(error);
        }
      }
    }
    await recordAudit({
      actorEmail: user.email,
      action: "meeting.recording",
      entityType: "meeting",
      entityId: meetingId,
      summary: fileName,
    });
  } catch (error) {
    rethrow(error);
    if (isS3NotConfigured(error)) go(path, { error: "s3_unconfigured" });
    console.error("recording confirm failed", error instanceof Error ? `${error.name}: ${error.message}` : "unknown");
    bail(path, error);
  }
  revalidatePath(path);
  go(path, { notice: "saved" });
}

export async function removeRecording(formData: FormData) {
  const user = await requireUser();
  const meetingId = optionalId(textValue(formData, "id"));
  const path = meetingId ? `/admin/meetings/${meetingId}` : "/admin/meetings";
  if (!meetingId) go(path, { error: "invalid" });
  try {
    const db = getDb();
    const [meeting] = await db
      .select({ recordingKey: meetings.recordingKey, recordingName: meetings.recordingName })
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1);
    if (!meeting) go(path, { error: "not_found" });
    if (meeting.recordingKey) await deleteRecordingObject(meeting.recordingKey);
    await db
      .update(meetings)
      .set({
        recordingKey: null,
        recordingName: null,
        recordingType: null,
        recordingBytes: null,
        updatedAt: new Date(),
      })
      .where(eq(meetings.id, meetingId));
    await recordAudit({
      actorEmail: user.email,
      action: "meeting.recording.remove",
      entityType: "meeting",
      entityId: meetingId,
      summary: meeting.recordingName || meetingId,
    });
  } catch (error) {
    rethrow(error);
    if (isS3NotConfigured(error)) go(path, { error: "s3_unconfigured" });
    bail(path, error);
  }
  revalidatePath(path);
  go(path, { notice: "saved" });
}

export async function importTranscript(formData: FormData) {
  const user = await requireUser();
  const meetingId = optionalId(textValue(formData, "id"));
  const path = meetingId ? `/admin/meetings/${meetingId}` : "/admin/meetings";
  const file = formData.get("file");
  if (!meetingId || !file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    go(path, { error: "invalid" });
  }
  const name = "name" in file ? String(file.name) : "";
  if (!TRANSCRIPT_EXTENSIONS.test(name)) go(path, { error: "file_type" });
  if (file.size < 1 || file.size > MAX_TRANSCRIPT_FILE_BYTES) go(path, { error: "file_size" });
  const transcript = (await file.text()).replace(/^\uFEFF/, "").trim();
  if (!transcript) go(path, { error: "invalid" });
  try {
    const db = getDb();
    const [meeting] = await db.select({ id: meetings.id, title: meetings.title }).from(meetings).where(eq(meetings.id, meetingId)).limit(1);
    if (!meeting) go(path, { error: "not_found" });
    await db.update(meetings).set({ transcript, updatedAt: new Date() }).where(eq(meetings.id, meetingId));
    await recordAudit({
      actorEmail: user.email,
      action: "meeting.transcript",
      entityType: "meeting",
      entityId: meetingId,
      summary: meeting.title,
    });
  } catch (error) {
    bail(path, error);
  }
  revalidatePath(path);
  go(path, { notice: "saved" });
}
