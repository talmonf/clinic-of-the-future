import { asc, desc } from "drizzle-orm";
import { TaskForm } from "@/components/admin/forms";
import { BackLink, Flash, titleClass } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contacts, documents, meetings } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { t } from "@/lib/i18n";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function NewTaskPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const db = getDb();
  const [docs, meetingRows, people] = await Promise.all([
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
    db
      .select({ id: meetings.id, title: meetings.title, kind: meetings.kind, startsAt: meetings.startsAt })
      .from(meetings)
      .orderBy(desc(meetings.createdAt)),
    db.select({ id: contacts.id, name: contacts.name }).from(contacts).orderBy(asc(contacts.name)),
  ]);
  return (
    <div className="max-w-6xl">
      <BackLink href="/admin/tasks" />
      <h1 className={`${titleClass} mb-4 mt-3`}>{t.admin.create}</h1>
      <Flash {...flash} />
      <TaskForm
        docs={docs}
        meetings={meetingRows}
        preset={{ meetingId: one(params.meeting), documentId: one(params.document) }}
        contacts={people}
        addedBy={user.name}
        returnTo="/admin/tasks/new"
      />
    </div>
  );
}
