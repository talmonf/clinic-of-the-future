import {
  compareNumber,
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
import { optionalId } from "@/lib/options";

export const fileSorts = ["name", "description", "meeting", "size", "created"] as const;
export type FileSort = (typeof fileSorts)[number];

export type FileListRow = {
  id: string;
  fileName: string;
  description: string;
  meetingId: string;
  meetingTitle: string;
  byteSize: number;
  createdAt: Date;
};

export type FileListQuery = {
  sort: FileSort;
  dir: SortDir;
  meetingId: string;
  q: string;
  createdFrom: string;
  createdTo: string;
};

export function fileListQuery(params: Record<string, string | string[] | undefined>): FileListQuery {
  return {
    sort: readSort(params, fileSorts, "created"),
    dir: readDir(params),
    meetingId: optionalId(textParam(params, "meeting")) ?? "",
    q: textParam(params, "q"),
    createdFrom: isoDate(one(params.createdFrom)),
    createdTo: isoDate(one(params.createdTo)),
  };
}

export function applyFileList<T extends FileListRow>(rows: T[], query: FileListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.meetingId && row.meetingId !== query.meetingId) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    return matchesText(needle, [row.fileName, row.description, row.meetingTitle]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "size") return compareNumber(left.byteSize, right.byteSize, query.dir);
    if (query.sort === "description") return compareText(left.description, right.description, query.dir);
    if (query.sort === "meeting") return compareText(left.meetingTitle, right.meetingTitle, query.dir);
    return compareText(left.fileName, right.fileName, query.dir);
  });
  return filtered;
}

export function fileListHref(query: FileListQuery, patch: Partial<FileListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/files", {
    ...sortEntries(next.sort, next.dir, "created", "desc"),
    meeting: next.meetingId,
    q: next.q,
    createdFrom: next.createdFrom,
    createdTo: next.createdTo,
  });
}
