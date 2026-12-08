import { isoDate, withinDayRange } from "@/lib/day-range";
import { one } from "@/lib/format";

export type SortDir = "asc" | "desc";

export type DateQuery = {
  createdFrom: string;
  createdTo: string;
  updatedFrom: string;
  updatedTo: string;
};

type Params = Record<string, string | string[] | undefined>;

export function readSort<T extends string>(params: Params, sorts: readonly T[], fallback: T): T {
  const sort = one(params.sort);
  return sorts.includes(sort as T) ? (sort as T) : fallback;
}

export function readDir(params: Params, fallback: SortDir = "desc"): SortDir {
  const dir = one(params.dir);
  return dir === "asc" || dir === "desc" ? dir : fallback;
}

export function readDateQuery(params: Params): DateQuery {
  return {
    createdFrom: isoDate(one(params.createdFrom)),
    createdTo: isoDate(one(params.createdTo)),
    updatedFrom: isoDate(one(params.updatedFrom)),
    updatedTo: isoDate(one(params.updatedTo)),
  };
}

export function textParam(params: Params, key: string) {
  return (one(params[key]) ?? "").trim();
}

export function matchesCreated(createdAt: Date, query: Pick<DateQuery, "createdFrom" | "createdTo">) {
  return withinDayRange(createdAt, query.createdFrom, query.createdTo);
}

export function matchesUpdated(updatedAt: Date, query: Pick<DateQuery, "updatedFrom" | "updatedTo">) {
  return withinDayRange(updatedAt, query.updatedFrom, query.updatedTo);
}

export function matchesText(needle: string, parts: Array<string | null | undefined>) {
  const query = needle.trim().toLowerCase();
  if (!query) return true;
  return parts
    .filter((part): part is string => Boolean(part))
    .join("\n")
    .toLowerCase()
    .includes(query);
}

export function factor(dir: SortDir) {
  return dir === "asc" ? 1 : -1;
}

export function compareText(left: string, right: string, dir: SortDir) {
  return left.localeCompare(right, "he") * factor(dir);
}

export function compareTime(left: Date | null | undefined, right: Date | null | undefined, dir: SortDir) {
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  return (left.getTime() - right.getTime()) * factor(dir);
}

export function compareNumber(left: number | null | undefined, right: number | null | undefined, dir: SortDir) {
  if (left == null && right == null) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  return (left - right) * factor(dir);
}

export function compareIso(left: string | null | undefined, right: string | null | undefined, dir: SortDir) {
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  return left.localeCompare(right) * factor(dir);
}

export function nextSortDir<T extends string>(column: T, sort: T, dir: SortDir, ascendingFirst: readonly T[]) {
  if (sort !== column) return ascendingFirst.includes(column) ? "asc" : "desc";
  return dir === "asc" ? "desc" : "asc";
}

export function listHref(path: string, entries: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(entries)) {
    if (value) params.set(key, value);
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

export function sortEntries(sort: string, dir: SortDir, defaultSort: string, defaultDir: SortDir) {
  if (sort === defaultSort && dir === defaultDir) return {};
  return { sort, dir };
}

export function dateEntries(query: DateQuery) {
  return {
    createdFrom: query.createdFrom,
    createdTo: query.createdTo,
    updatedFrom: query.updatedFrom,
    updatedTo: query.updatedTo,
  };
}
