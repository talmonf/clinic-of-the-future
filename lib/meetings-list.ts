import { isoDate, withinDayRange } from "@/lib/day-range";
import { one } from "@/lib/format";

export type MeetingListRow = {
  id: string;
  title: string;
  summary: string;
  detailedSummary: string;
  kind: string | null;
  startsAt: Date | null;
  reportedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  attendees: string;
  contactIds: string[];
};

export type MeetingListQuery = {
  createdFrom: string;
  createdTo: string;
  updatedFrom: string;
  updatedTo: string;
  contactId: string;
  q: string;
};

export function meetingListQuery(params: Record<string, string | string[] | undefined>): MeetingListQuery {
  return {
    createdFrom: isoDate(one(params.createdFrom)),
    createdTo: isoDate(one(params.createdTo)),
    updatedFrom: isoDate(one(params.updatedFrom)),
    updatedTo: isoDate(one(params.updatedTo)),
    contactId: one(params.contact) ?? "",
    q: (one(params.q) ?? "").trim(),
  };
}

export function applyMeetingList(rows: MeetingListRow[], query: MeetingListQuery) {
  const needle = query.q.toLowerCase();
  return rows.filter((row) => {
    if (query.contactId && !row.contactIds.includes(query.contactId)) return false;
    if (!withinDayRange(row.createdAt, query.createdFrom, query.createdTo)) return false;
    if (!withinDayRange(row.updatedAt, query.updatedFrom, query.updatedTo)) return false;
    if (!needle) return true;
    const text = [row.title, row.summary, row.detailedSummary].join("\n").toLowerCase();
    return text.includes(needle);
  });
}

/** Null dates stay last in both directions. */
function compareStarts(left: Date | null, right: Date | null, dir: "asc" | "desc") {
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  const diff = left.getTime() - right.getTime();
  return dir === "asc" ? diff : -diff;
}

export function splitMeetingList(rows: MeetingListRow[]) {
  const planned = rows.filter((row) => !row.reportedAt);
  const past = rows.filter((row) => row.reportedAt);
  planned.sort((left, right) => compareStarts(left.startsAt, right.startsAt, "asc"));
  past.sort((left, right) => compareStarts(left.startsAt, right.startsAt, "desc"));
  return { planned, past };
}

export function meetingListHref(query: MeetingListQuery, patch: Partial<MeetingListQuery> = {}) {
  const next = { ...query, ...patch };
  const params = new URLSearchParams();
  if (next.createdFrom) params.set("createdFrom", next.createdFrom);
  if (next.createdTo) params.set("createdTo", next.createdTo);
  if (next.updatedFrom) params.set("updatedFrom", next.updatedFrom);
  if (next.updatedTo) params.set("updatedTo", next.updatedTo);
  if (next.contactId) params.set("contact", next.contactId);
  if (next.q) params.set("q", next.q);
  const search = params.toString();
  return search ? `/admin/meetings?${search}` : "/admin/meetings";
}
