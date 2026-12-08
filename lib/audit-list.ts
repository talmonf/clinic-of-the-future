import {
  compareText,
  compareTime,
  listHref,
  matchesCreated,
  matchesText,
  readDir,
  readSort,
  sortEntries,
  textParam,
  type SortDir,
} from "@/lib/list-query";
import { isoDate } from "@/lib/day-range";
import { one } from "@/lib/format";

export const auditSorts = ["created", "action", "summary", "actor"] as const;
export type AuditSort = (typeof auditSorts)[number];

export type AuditListRow = {
  id: string;
  summary: string;
  action: string;
  actorEmail: string | null;
  createdAt: Date;
};

export type AuditListQuery = {
  sort: AuditSort;
  dir: SortDir;
  q: string;
  createdFrom: string;
  createdTo: string;
};

export function auditListQuery(params: Record<string, string | string[] | undefined>): AuditListQuery {
  return {
    sort: readSort(params, auditSorts, "created"),
    dir: readDir(params),
    q: textParam(params, "q"),
    createdFrom: isoDate(one(params.createdFrom)),
    createdTo: isoDate(one(params.createdTo)),
  };
}

export function applyAuditList(rows: AuditListRow[], query: AuditListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (!matchesCreated(row.createdAt, query)) return false;
    return matchesText(needle, [row.summary, row.action, row.actorEmail]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "action") return compareText(left.action, right.action, query.dir);
    if (query.sort === "actor") return compareText(left.actorEmail ?? "", right.actorEmail ?? "", query.dir);
    return compareText(left.summary, right.summary, query.dir);
  });
  return filtered;
}

export function auditListHref(query: AuditListQuery, patch: Partial<AuditListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/audit", {
    ...sortEntries(next.sort, next.dir, "created", "desc"),
    q: next.q,
    createdFrom: next.createdFrom,
    createdTo: next.createdTo,
  });
}
