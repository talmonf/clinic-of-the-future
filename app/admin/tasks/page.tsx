import { asc, desc } from "drizzle-orm";
import { LinkedCell, PlainHead, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { DeleteTaskButton } from "@/components/admin/delete-task-button";
import { TaskFilters } from "@/components/admin/task-filters";
import { CreateLink, Flash, ListHeader, quietClass } from "@/components/admin/ui";
import { setTaskStatus } from "@/lib/actions/tasks";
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
        {rows.map((row) => {
          const href = `/admin/tasks/${row.id}`;
          const overdue = taskIsOverdue(row);
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell dense href={href}>{row.title}</LinkedCell>
              <LinkedCell dense href={href}>{t.taskStatus[row.status as keyof typeof t.taskStatus]}</LinkedCell>
              <LinkedCell dense href={href}>
                <span dir="ltr">{row.status === "in_progress" && row.percentComplete != null ? `${row.percentComplete}%` : "—"}</span>
              </LinkedCell>
              <LinkedCell dense href={href}>{row.ownerName || "—"}</LinkedCell>
              <LinkedCell dense href={href}>{priorityLabel(row.priority)}</LinkedCell>
              <LinkedCell dense href={href}>
                <span className={overdue ? "font-medium text-clay" : undefined}>
                  {formatDay(row.dueOn)}
                  {overdue ? ` · ${t.admin.overdue}` : ""}
                </span>
              </LinkedCell>
              <LinkedCell dense href={href}>{documentLabel(row.documentAction, row.documentTitle)}</LinkedCell>
              <LinkedCell dense href={href}>{meetingLabel(row.meetingKind, row.meetingTitle, row.meetingStartsAt)}</LinkedCell>
              <LinkedCell dense href={href}>{row.createdByName || "—"}</LinkedCell>
              <LinkedCell dense href={href}>{formatDate(row.createdAt)}</LinkedCell>
              <LinkedCell dense href={href}>{formatDate(row.updatedAt)}</LinkedCell>
              <td className="whitespace-nowrap px-3 py-1.5">
                <div className="flex flex-nowrap gap-2">
                  <form action={setTaskStatus}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="status" value={row.status === "done" ? "open" : "done"} />
                    <input type="hidden" name="returnTo" value={listHref} />
                    <button className={quietClass}>{row.status === "done" ? t.admin.reopen : t.admin.markDone}</button>
                  </form>
                  <DeleteTaskButton id={row.id} title={row.title} returnTo={listHref} />
                </div>
              </td>
            </tr>
          );
        })}
      </RecordTable>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted">{t.admin.empty}</p> : null}
    </div>
  );
}
