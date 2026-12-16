import { asc, desc } from "drizzle-orm";
import { PlainHead, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { TaskFilters } from "@/components/admin/task-filters";
import { TaskRows, type TaskRowView } from "@/components/admin/task-rows";
import { CreateLink, Flash, ListHeader } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contacts, documents, meetings, tasks } from "@/lib/db/schema";
import { formatDate, formatDay } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { meetingKindLabel } from "@/lib/meeting-label";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";
import {
  applyTaskList,
  documentActionName,
  taskCreateHref,
  taskIsOverdue,
  taskListHref,
  taskListQuery,
  type TaskSort,
} from "@/lib/tasks-list";

const columns: { key: TaskSort; label: string }[] = [
  { key: "title", label: t.admin.title },
  { key: "status", label: t.admin.status },
  { key: "progress", label: t.admin.percentComplete },
  { key: "owner", label: t.admin.assignee },
  { key: "priority", label: t.admin.priority },
  { key: "due", label: t.admin.due },
  { key: "document", label: t.admin.document },
  { key: "meeting", label: t.admin.meetingKind },
  { key: "added", label: t.admin.addedBy },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: TaskSort[] = ["title", "status", "progress", "owner", "priority", "document", "meeting", "added"];

function priorityLabel(priority: string | null) {
  return priority && priority in t.taskPriority ? t.taskPriority[priority as keyof typeof t.taskPriority] : "—";
}

function documentLabel(action: string | null, title: string) {
  if (!title) return "—";
  const name = documentActionName(action);
  return name ? `${name} · ${title}` : title;
}

function meetingLabel(kind: string | null, title: string, startsAt: Date | null) {
  if (!title) return "—";
  const parts = [meetingKindLabel(kind), title].filter(Boolean);
  if (!startsAt) parts.push(t.admin.unscheduled);
  return parts.join(" · ");
}

function taskRowView(row: {
  id: string;
  title: string;
  status: string;
  percentComplete: number | null;
  ownerName: string;
  priority: string | null;
  dueOn: string | null;
  documentAction: string | null;
  documentTitle: string;
  meetingKind: string | null;
  meetingTitle: string;
  meetingStartsAt: Date | null;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
}): TaskRowView {
  const overdue = taskIsOverdue(row);
  return {
    id: row.id,
    href: `/admin/tasks/${row.id}`,
    title: row.title,
    status: t.taskStatus[row.status as keyof typeof t.taskStatus],
    progress: row.status === "in_progress" && row.percentComplete != null ? `${row.percentComplete}%` : "—",
    owner: row.ownerName || "—",
    priority: priorityLabel(row.priority),
    due: `${formatDay(row.dueOn)}${overdue ? ` · ${t.admin.overdue}` : ""}`,
    overdue,
    document: documentLabel(row.documentAction, row.documentTitle),
    meeting: meetingLabel(row.meetingKind, row.meetingTitle, row.meetingStartsAt),
    added: row.createdByName || "—",
    created: formatDate(row.createdAt),
    updated: formatDate(row.updatedAt),
    done: row.status === "done",
  };
}

export default async function TasksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = taskListQuery(params);
  const db = getDb();
  const [taskRows, docs, meetingRows, people] = await Promise.all([
    db.select().from(tasks),
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
    db
      .select({ id: meetings.id, title: meetings.title, kind: meetings.kind, startsAt: meetings.startsAt })
      .from(meetings)
      .orderBy(desc(meetings.createdAt)),
    db.select({ id: contacts.id, name: contacts.name }).from(contacts).orderBy(asc(contacts.name)),
  ]);
  const meetingById = new Map(meetingRows.map((meeting) => [meeting.id, meeting]));
  const documentTitles = new Map(docs.map((doc) => [doc.id, doc.title]));
  const contactNames = new Map(people.map((person) => [person.id, person.name]));
  const rows = applyTaskList(
    taskRows.map((row) => {
      const meeting = row.meetingId ? meetingById.get(row.meetingId) : undefined;
      return {
        ...row,
        ownerName: row.assigneeContactId ? (contactNames.get(row.assigneeContactId) ?? row.ownerName) : row.ownerName,
        documentTitle: row.documentId ? (documentTitles.get(row.documentId) ?? "") : "",
        meetingTitle: meeting?.title ?? "",
        meetingKind: meeting?.kind ?? null,
        meetingStartsAt: meeting?.startsAt ?? null,
      };
    }),
    query,
  );
  const listHref = taskListHref(query);

  return (
    <div>
      <ListHeader title={t.nav.tasks} action={<CreateLink href={taskCreateHref(query)} />} />
      <Flash {...flash} />
      <TaskFilters query={query} docs={docs} meetings={meetingRows} contacts={people} />
      <RecordTable
        minWidth="min-w-[88rem]"
        head={
          <>
            <SortHead dense href={taskListHref(query, { sort: "order", dir: "asc" })}>
              {t.admin.order}
              {sortMark(query.sort === "order", "asc")}
            </SortHead>
            {columns.map((column) => {
              const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
              return (
                <SortHead key={column.key} dense href={taskListHref(query, { sort: column.key, dir })}>
                  {column.label}
                  {sortMark(query.sort === column.key, query.dir)}
                </SortHead>
              );
            })}
            <PlainHead dense>
              <span className="sr-only">{t.admin.status}</span>
            </PlainHead>
          </>
        }
      >
        <TaskRows manual={query.sort === "order"} returnTo={listHref} rows={rows.map((row) => taskRowView(row))} />
      </RecordTable>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted">{t.admin.empty}</p> : null}
    </div>
  );
}
