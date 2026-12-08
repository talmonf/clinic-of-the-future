import { asc, desc } from "drizzle-orm";
import { LinkedCell, PlainHead, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { TaskFilters } from "@/components/admin/task-filters";
import { CreateLink, Flash, ListHeader, quietClass } from "@/components/admin/ui";
import { setTaskStatus } from "@/lib/actions/tasks";
import { getDb } from "@/lib/db";
import { documents, meetings, tasks } from "@/lib/db/schema";
import { formatDay, formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";
import { applyTaskList, taskCreateHref, taskListHref, taskListQuery, type TaskSort } from "@/lib/tasks-list";

const columns: { key: TaskSort; label: string }[] = [
  { key: "title", label: t.admin.title },
  { key: "status", label: t.admin.status },
  { key: "owner", label: t.admin.owner },
  { key: "due", label: t.admin.due },
  { key: "meeting", label: t.admin.meeting },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: TaskSort[] = ["title", "status", "owner", "meeting"];

export default async function TasksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = taskListQuery(params);
  const db = getDb();
  const [taskRows, docs, meetingRows] = await Promise.all([
    db.select().from(tasks),
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
    db.select({ id: meetings.id, title: meetings.title }).from(meetings).orderBy(desc(meetings.createdAt)),
  ]);
  const titles = new Map(meetingRows.map((meeting) => [meeting.id, meeting.title]));
  const rows = applyTaskList(
    taskRows.map((row) => ({
      ...row,
      meetingTitle: row.meetingId ? (titles.get(row.meetingId) ?? "") : "",
    })),
    query,
  );
  const listHref = taskListHref(query);

  return (
    <div>
      <ListHeader title={t.nav.tasks} action={<CreateLink href={taskCreateHref(query)} />} />
      <Flash {...flash} />
      <TaskFilters query={query} docs={docs} meetings={meetingRows} />
      <RecordTable
        minWidth="min-w-[64rem]"
        head={
          <>
            {columns.map((column) => {
              const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
              return (
                <SortHead key={column.key} href={taskListHref(query, { sort: column.key, dir })}>
                  {column.label}
                  {sortMark(query.sort === column.key, query.dir)}
                </SortHead>
              );
            })}
            <PlainHead>
              <span className="sr-only">{t.admin.status}</span>
            </PlainHead>
          </>
        }
      >
        {rows.map((row) => {
          const href = `/admin/tasks/${row.id}`;
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell href={href}>{row.title}</LinkedCell>
              <LinkedCell href={href}>{t.taskStatus[row.status as keyof typeof t.taskStatus]}</LinkedCell>
              <LinkedCell href={href}>{row.ownerName || "—"}</LinkedCell>
              <LinkedCell href={href}>{formatDay(row.dueOn)}</LinkedCell>
              <LinkedCell href={href}>{row.meetingTitle || "—"}</LinkedCell>
              <LinkedCell href={href}>{formatWhen(row.createdAt)}</LinkedCell>
              <LinkedCell href={href}>{formatWhen(row.updatedAt)}</LinkedCell>
              <td className="px-4 py-3">
                <form action={setTaskStatus}>
                  <input type="hidden" name="id" value={row.id} />
                  <input type="hidden" name="status" value={row.status === "open" ? "done" : "open"} />
                  <input type="hidden" name="returnTo" value={listHref} />
                  <button className={quietClass}>{row.status === "open" ? t.admin.markDone : t.admin.reopen}</button>
                </form>
              </td>
            </tr>
          );
        })}
      </RecordTable>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted">{t.admin.empty}</p> : null}
    </div>
  );
}
