import { jerusalemToday } from "@/lib/day-range";
import { t } from "@/lib/i18n";
import {
  compareIso,
  compareNumber,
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
import { meetingKindLabel } from "@/lib/meeting-label";
import { isTaskPriority, isTaskStatus, optionalId } from "@/lib/options";

export const taskSorts = [
  "order",
  "title",
  "status",
  "progress",
  "owner",
  "priority",
  "due",
  "document",
  "meeting",
  "added",
  "created",
  "updated",
] as const;
export type TaskSort = (typeof taskSorts)[number];

export type TaskListRow = {
  id: string;
  title: string;
  details: string;
  status: string;
  percentComplete: number | null;
  position: number;
  ownerName: string;
  assigneeContactId: string | null;
  priority: string | null;
  dueOn: string | null;
  documentAction: string | null;
  documentId: string | null;
  documentTitle: string;
  meetingId: string | null;
  meetingTitle: string;
  meetingKind: string | null;
  meetingStartsAt: Date | null;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
};

export type TaskListQuery = DateQuery & {
  sort: TaskSort;
  dir: SortDir;
  status: string;
  meetingId: string;
  documentId: string;
  assigneeId: string;
  priority: string;
  overdue: string;
  q: string;
};

const priorityRank: Record<string, number> = { low: 1, medium: 2, high: 3 };

function shownPercent(row: TaskListRow) {
  return row.status === "in_progress" ? row.percentComplete : null;
}

function statusName(status: string) {
  return status in t.taskStatus ? t.taskStatus[status as keyof typeof t.taskStatus] : status;
}

export function documentActionName(action: string | null) {
  return action && action in t.documentAction ? t.documentAction[action as keyof typeof t.documentAction] : "";
}

export function taskIsOverdue(row: { dueOn: string | null; status: string }, today = jerusalemToday()) {
  return Boolean(row.dueOn && row.status !== "done" && row.dueOn < today);
}

function meetingSortText(row: TaskListRow) {
  return [meetingKindLabel(row.meetingKind), row.meetingTitle].filter(Boolean).join(" ");
}

export function taskListQuery(params: Record<string, string | string[] | undefined>): TaskListQuery {
  const status = textParam(params, "status");
  const priority = textParam(params, "priority");
  return {
    sort: readSort(params, taskSorts, "order"),
    dir: readDir(params),
    ...readDateQuery(params),
    status: isTaskStatus(status) ? status : "",
    meetingId: optionalId(textParam(params, "meeting")) ?? "",
    documentId: optionalId(textParam(params, "document")) ?? "",
    assigneeId: optionalId(textParam(params, "assignee")) ?? "",
    priority: isTaskPriority(priority) ? priority : "",
    overdue: textParam(params, "overdue") === "1" ? "1" : "",
    q: textParam(params, "q"),
  };
}

export function applyTaskList(rows: TaskListRow[], query: TaskListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.status && row.status !== query.status) return false;
    if (query.meetingId && row.meetingId !== query.meetingId) return false;
    if (query.documentId && row.documentId !== query.documentId) return false;
    if (query.priority && row.priority !== query.priority) return false;
    if (query.assigneeId && row.assigneeContactId !== query.assigneeId) return false;
    if (query.overdue && !taskIsOverdue(row)) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.title, row.details, row.ownerName, row.createdByName, row.documentTitle, row.meetingTitle]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "order") return compareNumber(left.position, right.position, "asc");
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "status") return compareText(statusName(left.status), statusName(right.status), query.dir);
    if (query.sort === "progress") return compareNumber(shownPercent(left), shownPercent(right), query.dir);
    if (query.sort === "owner") return compareText(left.ownerName, right.ownerName, query.dir);
    if (query.sort === "priority") {
      return compareNumber(priorityRank[left.priority ?? ""], priorityRank[right.priority ?? ""], query.dir);
    }
    if (query.sort === "due") return compareIso(left.dueOn, right.dueOn, query.dir);
    if (query.sort === "document") {
      return compareText(
        [documentActionName(left.documentAction), left.documentTitle].filter(Boolean).join(" "),
        [documentActionName(right.documentAction), right.documentTitle].filter(Boolean).join(" "),
        query.dir,
      );
    }
    if (query.sort === "meeting") return compareText(meetingSortText(left), meetingSortText(right), query.dir);
    if (query.sort === "added") return compareText(left.createdByName, right.createdByName, query.dir);
    return compareText(left.title, right.title, query.dir);
  });
  return filtered;
}

export function taskListHref(query: TaskListQuery, patch: Partial<TaskListQuery> = {}) {
  const next = { ...query, ...patch };
  const dir = next.sort === "order" ? "asc" : next.dir;
  return listHref("/admin/tasks", {
    ...sortEntries(next.sort, dir, "order", "asc"),
    ...dateEntries(next),
    status: next.status,
    meeting: next.meetingId,
    document: next.documentId,
    assignee: next.assigneeId,
    priority: next.priority,
    overdue: next.overdue,
    q: next.q,
  });
}

export function taskCreateHref(query: TaskListQuery) {
  return listHref("/admin/tasks/new", { meeting: query.meetingId, document: query.documentId });
}
