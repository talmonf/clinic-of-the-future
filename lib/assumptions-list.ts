import {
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

export const assumptionSorts = ["statement", "importance", "certainty", "created", "updated"] as const;
export type AssumptionSort = (typeof assumptionSorts)[number];

export type AssumptionListRow = {
  id: string;
  statement: string;
  importance: string;
  certainty: string;
  finding: string;
  documentId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type AssumptionListQuery = DateQuery & {
  sort: AssumptionSort;
  dir: SortDir;
  documentId: string;
  q: string;
};

export function assumptionListQuery(params: Record<string, string | string[] | undefined>): AssumptionListQuery {
  return {
    sort: readSort(params, assumptionSorts, "created"),
    dir: readDir(params),
    ...readDateQuery(params),
    documentId: optionalId(textParam(params, "document")) ?? "",
    q: textParam(params, "q"),
  };
}

export function applyAssumptionList(rows: AssumptionListRow[], query: AssumptionListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.documentId && row.documentId !== query.documentId) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.statement, row.importance, row.certainty, row.finding]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "importance") return compareText(left.importance, right.importance, query.dir);
    if (query.sort === "certainty") return compareText(left.certainty, right.certainty, query.dir);
    return compareText(left.statement, right.statement, query.dir);
  });
  return filtered;
}

export function assumptionListHref(query: AssumptionListQuery, patch: Partial<AssumptionListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/assumptions", {
    ...sortEntries(next.sort, next.dir, "created", "desc"),
    ...dateEntries(next),
    document: next.documentId,
    q: next.q,
  });
}

export function assumptionCreateHref(query: AssumptionListQuery) {
  return listHref("/admin/assumptions/new", { document: query.documentId });
}
