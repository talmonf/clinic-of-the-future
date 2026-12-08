import { t } from "@/lib/i18n";
import {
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
import { isDocumentStatus } from "@/lib/options";

export const documentClusters = ["א", "ב", "ג", "ד", "ה"] as const;
export const documentSorts = ["number", "title", "cluster", "status", "created", "updated"] as const;
export type DocumentSort = (typeof documentSorts)[number];

export type DocumentListRow = {
  id: string;
  number: number | null;
  title: string;
  cluster: string | null;
  status: string;
  kind: string;
  createdAt: Date;
  updatedAt: Date;
};

export type DocumentListQuery = DateQuery & {
  sort: DocumentSort;
  dir: SortDir;
  cluster: string;
  status: string;
  kind: string;
  q: string;
};

function clusterName(cluster: string | null) {
  if (cluster && cluster in t.clusters) return t.clusters[cluster as keyof typeof t.clusters];
  return cluster ?? "";
}

function statusName(status: string) {
  return status in t.status ? t.status[status as keyof typeof t.status] : status;
}

export function documentListQuery(params: Record<string, string | string[] | undefined>): DocumentListQuery {
  const cluster = textParam(params, "cluster");
  const status = textParam(params, "status");
  const kind = textParam(params, "kind");
  return {
    sort: readSort(params, documentSorts, "number"),
    dir: readDir(params, "asc"),
    ...readDateQuery(params),
    cluster: documentClusters.includes(cluster as (typeof documentClusters)[number]) ? cluster : "",
    status: isDocumentStatus(status) ? status : "",
    kind: kind === "master" || kind === "derivative" ? kind : "",
    q: textParam(params, "q"),
  };
}

export function applyDocumentList(rows: DocumentListRow[], query: DocumentListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.cluster && row.cluster !== query.cluster) return false;
    if (query.status && row.status !== query.status) return false;
    if (query.kind && row.kind !== query.kind) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.title]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "number") return compareNumber(left.number, right.number, query.dir);
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "cluster") return compareText(clusterName(left.cluster), clusterName(right.cluster), query.dir);
    if (query.sort === "status") return compareText(statusName(left.status), statusName(right.status), query.dir);
    return compareText(left.title, right.title, query.dir);
  });
  return filtered;
}

export function documentListHref(query: DocumentListQuery, patch: Partial<DocumentListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin", {
    ...sortEntries(next.sort, next.dir, "number", "asc"),
    ...dateEntries(next),
    cluster: next.cluster,
    status: next.status,
    kind: next.kind,
    q: next.q,
  });
}

export function documentClusterLabel(cluster: string | null) {
  return clusterName(cluster) || "—";
}

export function documentStatusLabel(status: string) {
  return statusName(status);
}
