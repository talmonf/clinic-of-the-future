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

export const riskSorts = ["risk", "probability", "impact", "owner", "created", "updated"] as const;
export type RiskSort = (typeof riskSorts)[number];

export type RiskListRow = {
  id: string;
  risk: string;
  probability: string;
  impact: string;
  prevention: string;
  response: string;
  ownerName: string;
  createdAt: Date;
  updatedAt: Date;
};

export type RiskListQuery = DateQuery & {
  sort: RiskSort;
  dir: SortDir;
  q: string;
};

export function riskListQuery(params: Record<string, string | string[] | undefined>): RiskListQuery {
  return {
    sort: readSort(params, riskSorts, "created"),
    dir: readDir(params),
    ...readDateQuery(params),
    q: textParam(params, "q"),
  };
}

export function applyRiskList(rows: RiskListRow[], query: RiskListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.risk, row.probability, row.impact, row.ownerName, row.prevention, row.response]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "probability") return compareText(left.probability, right.probability, query.dir);
    if (query.sort === "impact") return compareText(left.impact, right.impact, query.dir);
    if (query.sort === "owner") return compareText(left.ownerName, right.ownerName, query.dir);
    return compareText(left.risk, right.risk, query.dir);
  });
  return filtered;
}

export function riskListHref(query: RiskListQuery, patch: Partial<RiskListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/risks", {
    ...sortEntries(next.sort, next.dir, "created", "desc"),
    ...dateEntries(next),
    q: next.q,
  });
}
