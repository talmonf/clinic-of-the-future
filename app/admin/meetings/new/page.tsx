import { asc } from "drizzle-orm";
import { MeetingForm } from "@/components/admin/forms";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contacts, documents } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { t } from "@/lib/i18n";
import { taskFormReturn } from "@/lib/options";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function NewMeetingPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const returnTo = taskFormReturn(one(params.returnTo) ?? "");
  const db = getDb();
  const [docs, people] = await Promise.all([
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
    db.select({ id: contacts.id, name: contacts.name }).from(contacts).orderBy(asc(contacts.name)),
  ]);
  return (
    <div className="max-w-3xl">
      <BackLink href="/admin/meetings" />
      <PageIntro title={t.admin.create} />
      <Flash {...flash} />
      <MeetingForm docs={docs} contacts={people} returnTo={returnTo ?? undefined} />
    </div>
  );
}
