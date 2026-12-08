import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { ContactForm } from "@/components/admin/forms";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { isGoogleResourceName, type ContactFormValues } from "@/lib/contact-details";
import { getDb } from "@/lib/db";
import { contacts } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { readGoogleContact } from "@/lib/google-contacts";
import { t } from "@/lib/i18n";
import type { SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function NewContactPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const flash = { error: one(params.error), notice: one(params.notice) };
  const google = one(params.google) ?? "";
  let row: ContactFormValues | undefined;
  let googleError: string | undefined;
  if (isGoogleResourceName(google)) {
    const [existing] = await getDb()
      .select({ id: contacts.id })
      .from(contacts)
      .where(eq(contacts.googleResourceName, google))
      .limit(1);
    if (existing) redirect(`/admin/contacts/${existing.id}?google=${encodeURIComponent(google)}`);
    const read = await readGoogleContact(user.email, google);
    if (read.status === "ok") row = read.data;
    else googleError = "google";
  }
  return (
    <div className="max-w-3xl">
      <BackLink href="/admin/contacts" />
      <PageIntro title={t.admin.create} />
      <Flash {...flash} error={flash.error ?? googleError} />
      <ContactForm row={row} />
    </div>
  );
}
