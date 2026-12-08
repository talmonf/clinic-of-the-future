import { asc, desc } from "drizzle-orm";
import { DecisionForm } from "@/components/admin/forms";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { documents, meetings } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { t } from "@/lib/i18n";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function NewDecisionPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const db = getDb();
  const [docs, meetingRows] = await Promise.all([
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
    db.select({ id: meetings.id, title: meetings.title }).from(meetings).orderBy(desc(meetings.createdAt)),
  ]);
  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/decisions" />
      <PageIntro title={t.admin.create} />
      <Flash {...flash} />
      <DecisionForm docs={docs} meetings={meetingRows} preset={{ meetingId: one(params.meeting), documentId: one(params.document) }} />
    </div>
  );
}
