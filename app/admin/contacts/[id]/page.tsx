import { asc, desc, eq } from "drizzle-orm";
import { ContactForm } from "@/components/admin/forms";
import { NotesPanel } from "@/components/admin/notes-panel";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { contactFormValues, isGoogleResourceName, overlayGoogleContact } from "@/lib/contact-details";
import { getDb } from "@/lib/db";
import { contactChannels, contacts, notes } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { readGoogleContact } from "@/lib/google-contacts";
import { t } from "@/lib/i18n";
import type { SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const flash = { error: one(query.error), notice: one(query.notice) };
  const db = getDb();
  const [row] = await db.select().from(contacts).where(eq(contacts.id, id)).limit(1);
  if (!row) {
    return (
      <div>
        <BackLink href="/admin/contacts" />
        <p className="mt-4">{t.errors.not_found}</p>
      </div>
    );
  }
  const channelRows = await db
    .select({
      kind: contactChannels.kind,
      label: contactChannels.label,
      value: contactChannels.value,
    })
    .from(contactChannels)
    .where(eq(contactChannels.contactId, id))
    .orderBy(asc(contactChannels.position));
  let form = contactFormValues(row, channelRows);
  const google = one(query.google) ?? "";
  let googleError: string | undefined;
  if (isGoogleResourceName(google)) {
    const read = await readGoogleContact(user.email, google);
    if (read.status === "ok") form = overlayGoogleContact(form, read.data);
    else googleError = "google";
  }
  const noteRows = await db.select().from(notes).where(eq(notes.contactId, id)).orderBy(desc(notes.createdAt));
  return (
    <div className="max-w-3xl">
      <BackLink href="/admin/contacts" />
      <PageIntro title={row.name}>
        <p>
          {t.contactSource[row.source]} · {t.categories[row.category]}
        </p>
      </PageIntro>
      <Flash error={flash.error ?? googleError} notice={flash.notice} />
      <ContactForm row={form} />
      <NotesPanel back={`/admin/contacts/${row.id}`} hidden={{ contactId: row.id }} rows={noteRows} />
    </div>
  );
}
