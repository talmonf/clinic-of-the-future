import { t } from "@/lib/i18n";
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

export const agentSorts = ["name", "slug", "active", "created", "updated"] as const;
export type AgentSort = (typeof agentSorts)[number];

export type AgentListRow = {
  id: string;
  slug: string;
  name: string;
  purpose: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type AgentListQuery = DateQuery & {
  sort: AgentSort;
  dir: SortDir;
  active: string;
  q: string;
};

function activeName(active: boolean) {
  return active ? t.admin.agentActive : t.admin.agentInactive;
}

export function agentListQuery(params: Record<string, string | string[] | undefined>): AgentListQuery {
  const active = textParam(params, "active");
  return {
    sort: readSort(params, agentSorts, "created"),
    dir: readDir(params),
    ...readDateQuery(params),
    active: active === "yes" || active === "no" ? active : "",
    q: textParam(params, "q"),
  };
}

export function applyAgentList(rows: AgentListRow[], query: AgentListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.active === "yes" && !row.active) return false;
    if (query.active === "no" && row.active) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.name, row.slug, row.purpose]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "slug") return compareText(left.slug, right.slug, query.dir);
    if (query.sort === "active") return compareText(activeName(left.active), activeName(right.active), query.dir);
    return compareText(left.name, right.name, query.dir);
  });
  return filtered;
}

export function agentListHref(query: AgentListQuery, patch: Partial<AgentListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/agents", {
    ...sortEntries(next.sort, next.dir, "created", "desc"),
    ...dateEntries(next),
    active: next.active,
    q: next.q,
  });
}
