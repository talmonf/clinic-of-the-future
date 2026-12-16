import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { DeleteTaskButton } from "@/components/admin/delete-task-button";
import { TaskForm } from "@/components/admin/forms";
import { BackLink, Flash, createLinkClass, titleClass } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contacts, documents, meetings, tasks } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { t } from "@/lib/i18n";
import { meetingChoiceLabel } from "@/lib/meeting-label";
import { documentActionName } from "@/lib/tasks-list";
import { optionalId } from "@/lib/options";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function TaskPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const flash = await feedback(searchParams);
  const db = getDb();
  const [row] = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  if (!row) {
    return (
      <div>
        <BackLink href="/admin/tasks" />
        <p className="mt-4">{t.errors.not_found}</p>
      </div>
    );
  }
  const [docs, meetingRows, people] = await Promise.all([
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
    db
      .select({ id: meetings.id, title: meetings.title, kind: meetings.kind, startsAt: meetings.startsAt })
      .from(meetings)
      .orderBy(desc(meetings.createdAt)),
    db.select({ id: contacts.id, name: contacts.name }).from(contacts).orderBy(asc(contacts.name)),
  ]);
  const pickedMeeting = optionalId(one(query.meeting) ?? "");
  const meetingId = pickedMeeting ?? row.meetingId;
  const meeting = meetingId ? meetingRows.find((item) => item.id === meetingId) : undefined;
  const document = row.documentId ? docs.find((item) => item.id === row.documentId) : undefined;
  const action = documentActionName(row.documentAction);
  return (
    <div className="max-w-6xl">
      <BackLink href="/admin/tasks" />
      <div className="mb-4 mt-3 flex items-start justify-between gap-4">
        <h1 className={titleClass}>{row.title}</h1>
        <Link href="/admin/tasks/new" className={createLinkClass}>
          {t.admin.newTask}
        </Link>
      </div>
      <Flash {...flash} />
      {document || meeting ? (
        <p className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {document ? (
            <Link className="text-olive underline" href={`/admin/documents/${document.id}`}>
              {t.admin.document}: {action ? `${action} · ` : ""}
              {document.title}
            </Link>
          ) : null}
          {meeting ? (
            <Link className="text-olive underline" href={`/admin/meetings/${meeting.id}`}>
              {t.admin.meetingKind}: {meetingChoiceLabel(meeting)}
            </Link>
          ) : null}
        </p>
      ) : null}
      <TaskForm
        row={{ ...row, meetingId }}
        docs={docs}
        meetings={meetingRows}
        contacts={people}
        addedBy={row.createdByName || row.createdBy || ""}
        returnTo={`/admin/tasks/${row.id}`}
      />
      <div className="mt-3">
        <DeleteTaskButton id={row.id} title={row.title} returnTo="/admin/tasks" />
      </div>
    </div>
  );
}
