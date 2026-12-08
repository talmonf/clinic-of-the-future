"use server";

import { and, eq, notInArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/audit";
import {
  channelsFromForm,
  birthdayFromDisplay,
  isBirthdayValue,
  isContactEmail,
  isGoogleResourceName,
  type ContactChannelInput,
} from "@/lib/contact-details";
import { getDb, isDbUnavailable } from "@/lib/db";
import { contactChannels, contacts } from "@/lib/db/schema";
import { textValue } from "@/lib/format";
import { go, rethrow } from "@/lib/go";
import { isContactCategory, isContactStatus, optionalId } from "@/lib/options";
import { requireUser } from "@/lib/session";

function bail(path: string, error: unknown): never {
  rethrow(error);
  if (isDbUnavailable(error)) go(path, { error: "unavailable" });
  go(path, { error: "generic" });
}

async function replaceChannels(contactId: string, channels: ContactChannelInput[]) {
  const db = getDb();
  const inserted = channels.length
    ? await db
        .insert(contactChannels)
        .values(
          channels.map((channel, position) => ({
            contactId,
            kind: channel.kind,
            label: channel.label,
            value: channel.value,
            position,
          })),
        )
        .returning({ id: contactChannels.id })
    : [];
  const ids = inserted.map((row) => row.id);
  await db
    .delete(contactChannels)
    .where(
      ids.length
        ? and(eq(contactChannels.contactId, contactId), notInArray(contactChannels.id, ids))
        : eq(contactChannels.contactId, contactId),
    );
}

export async function saveContact(formData: FormData) {
  const user = await requireUser();
  const id = optionalId(textValue(formData, "id"));
  const path = id ? `/admin/contacts/${id}` : "/admin/contacts/new";
  const name = textValue(formData, "name");
  const category = textValue(formData, "category");
  const contactStatus = textValue(formData, "contactStatus");
  const birthday = birthdayFromDisplay(textValue(formData, "birthday"));
  const googleResourceName = textValue(formData, "googleResourceName");
  const validGoogleId = isGoogleResourceName(googleResourceName) ? googleResourceName : null;
  if (googleResourceName && !validGoogleId) go(path, { error: "invalid" });
  if (birthday === null || !name || !isContactCategory(category) || !isContactStatus(contactStatus) || !isBirthdayValue(birthday)) {
    go(path, { error: "invalid" });
  }
  const channels = channelsFromForm(formData);
  if (!channels) go(path, { error: "invalid" });
  if (channels.some((channel) => channel.kind === "email" && !isContactEmail(channel.value))) {
    go(path, { error: "invalid" });
  }
  const email = channels.find((channel) => channel.kind === "email")?.value ?? "";
  const values = {
    name,
    givenNameHe: textValue(formData, "givenNameHe"),
    familyNameHe: textValue(formData, "familyNameHe"),
    givenNameEn: textValue(formData, "givenNameEn"),
    familyNameEn: textValue(formData, "familyNameEn"),
    email: email || null,
    organization: textValue(formData, "organization"),
    jobTitle: textValue(formData, "jobTitle"),
    department: textValue(formData, "department"),
    birthday,
    category,
    contactStatus,
    contribution: textValue(formData, "contribution"),
    mutualValue: textValue(formData, "mutualValue"),
    nextAction: textValue(formData, "nextAction"),
    message: textValue(formData, "message"),
    clinicConnection: textValue(formData, "clinicConnection"),
    updatedAt: new Date(),
  };
  try {
    const db = getDb();
    if (validGoogleId) {
      const [taken] = await db
        .select({ id: contacts.id })
        .from(contacts)
        .where(eq(contacts.googleResourceName, validGoogleId))
        .limit(1);
      if (taken && taken.id !== id) {
        go(`/admin/contacts/${taken.id}`, { google: validGoogleId });
      }
    }
    if (id) {
      await db
        .update(contacts)
        .set(validGoogleId ? { ...values, googleResourceName: validGoogleId } : values)
        .where(eq(contacts.id, id));
      await replaceChannels(id, channels);
      await recordAudit({
        actorEmail: user.email,
        action: "contact.update",
        entityType: "contact",
        entityId: id,
        summary: name,
      });
    } else {
      const [row] = await db
        .insert(contacts)
        .values({
          ...values,
          source: validGoogleId ? "google" : "manual",
          googleResourceName: validGoogleId,
        })
        .returning({ id: contacts.id });
      if (row?.id) await replaceChannels(row.id, channels);
      await recordAudit({
        actorEmail: user.email,
        action: "contact.create",
        entityType: "contact",
        entityId: row?.id,
        summary: name,
      });
      revalidatePath("/admin/contacts");
      if (row?.id) go(`/admin/contacts/${row.id}`, { notice: "created" });
      go("/admin/contacts", { notice: "created" });
    }
  } catch (error) {
    bail(path, error);
  }
  revalidatePath("/admin/contacts");
  revalidatePath(path);
  go(path, { notice: "saved" });
}
