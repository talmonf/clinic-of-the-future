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
import { optionalId } from "@/lib/options";

export const decisionSorts = ["subject", "decided", "owner", "created", "updated"] as const;
export type DecisionSort = (typeof decisionSorts)[number];

export type DecisionListRow = {
  id: string;
  subject: string;
  decision: string;
  rationale: string;
  ownerName: string;
  decidedOn: string | null;
  meetingId: string | null;
  documentId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type DecisionListQuery = DateQuery & {
  sort: DecisionSort;
  dir: SortDir;
  meetingId: string;
  documentId: string;
  q: string;
};

export function decisionListQuery(params: Record<string, string | string[] | undefined>): DecisionListQuery {
  return {
    sort: readSort(params, decisionSorts, "created"),
    dir: readDir(params),
    ...readDateQuery(params),
    meetingId: optionalId(textParam(params, "meeting")) ?? "",
    documentId: optionalId(textParam(params, "document")) ?? "",
    q: textParam(params, "q"),
  };
}

export function applyDecisionList(rows: DecisionListRow[], query: DecisionListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.meetingId && row.meetingId !== query.meetingId) return false;
    if (query.documentId && row.documentId !== query.documentId) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.subject, row.decision, row.rationale, row.ownerName]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "decided") return compareIso(left.decidedOn, right.decidedOn, query.dir);
    if (query.sort === "owner") return compareText(left.ownerName, right.ownerName, query.dir);
    return compareText(left.subject, right.subject, query.dir);
  });
  return filtered;
}

export function decisionListHref(query: DecisionListQuery, patch: Partial<DecisionListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/decisions", {
    ...sortEntries(next.sort, next.dir, "created", "desc"),
    ...dateEntries(next),
    meeting: next.meetingId,
    document: next.documentId,
    q: next.q,
  });
}

export function decisionCreateHref(query: DecisionListQuery) {
  return listHref("/admin/decisions/new", { meeting: query.meetingId, document: query.documentId });
}
