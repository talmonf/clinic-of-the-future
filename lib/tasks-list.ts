import { t } from "@/lib/i18n";
import {
  compareIso,
  compareText,
  compareTime,
  dateEntries,
  listHref,
  matchesCreated,
  matchesText,
  matchesUpdated,
  readDateQuery,
  readDir,
  readSort,
  sortEntries,
  textParam,
  type DateQuery,
  type SortDir,
} from "@/lib/list-query";
import { isTaskStatus, optionalId } from "@/lib/options";

export const taskSorts = ["title", "status", "owner", "due", "meeting", "created", "updated"] as const;
export type TaskSort = (typeof taskSorts)[number];

export type TaskListRow = {
  id: string;
  title: string;
  details: string;
  status: string;
  ownerName: string;
  dueOn: string | null;
  meetingId: string | null;
  meetingTitle: string;
  documentId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TaskListQuery = DateQuery & {
  sort: TaskSort;
  dir: SortDir;
  status: string;
  meetingId: string;
  documentId: string;
  q: string;
};

function statusName(status: string) {
  return status in t.taskStatus ? t.taskStatus[status as keyof typeof t.taskStatus] : status;
}

export function taskListQuery(params: Record<string, string | string[] | undefined>): TaskListQuery {
  const status = textParam(params, "status");
  return {
    sort: readSort(params, taskSorts, "created"),
    dir: readDir(params),
    ...readDateQuery(params),
    status: isTaskStatus(status) ? status : "",
    meetingId: optionalId(textParam(params, "meeting")) ?? "",
    documentId: optionalId(textParam(params, "document")) ?? "",
    q: textParam(params, "q"),
  };
}

export function applyTaskList(rows: TaskListRow[], query: TaskListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.status && row.status !== query.status) return false;
    if (query.meetingId && row.meetingId !== query.meetingId) return false;
    if (query.documentId && row.documentId !== query.documentId) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.title, row.details, row.ownerName]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "status") return compareText(statusName(left.status), statusName(right.status), query.dir);
    if (query.sort === "owner") return compareText(left.ownerName, right.ownerName, query.dir);
    if (query.sort === "due") return compareIso(left.dueOn, right.dueOn, query.dir);
    if (query.sort === "meeting") return compareText(left.meetingTitle, right.meetingTitle, query.dir);
    return compareText(left.title, right.title, query.dir);
  });
  return filtered;
}

export function taskListHref(query: TaskListQuery, patch: Partial<TaskListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/tasks", {
    ...sortEntries(next.sort, next.dir, "created", "desc"),
    ...dateEntries(next),
    status: next.status,
    meeting: next.meetingId,
    document: next.documentId,
    q: next.q,
  });
}

export function taskCreateHref(query: TaskListQuery) {
  return listHref("/admin/tasks/new", { meeting: query.meetingId, document: query.documentId });
}
