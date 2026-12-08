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
import { isAppointmentKind, optionalId } from "@/lib/options";

export const appointmentSorts = ["title", "kind", "starts", "with", "created", "updated"] as const;
export type AppointmentSort = (typeof appointmentSorts)[number];

export type AppointmentListRow = {
  id: string;
  title: string;
  kind: string;
  startsAt: Date | null;
  withWhom: string;
  location: string;
  notes: string;
  contactId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type AppointmentListQuery = DateQuery & {
  sort: AppointmentSort;
  dir: SortDir;
  kind: string;
  contactId: string;
  q: string;
};

function kindName(kind: string) {
  return kind in t.appointmentKind ? t.appointmentKind[kind as keyof typeof t.appointmentKind] : kind;
}

export function appointmentListQuery(params: Record<string, string | string[] | undefined>): AppointmentListQuery {
  const kind = textParam(params, "kind");
  return {
    sort: readSort(params, appointmentSorts, "starts"),
    dir: readDir(params),
    ...readDateQuery(params),
    kind: isAppointmentKind(kind) ? kind : "",
    contactId: optionalId(textParam(params, "contact")) ?? "",
    q: textParam(params, "q"),
  };
}

export function applyAppointmentList(rows: AppointmentListRow[], query: AppointmentListQuery) {
  const needle = query.q.toLowerCase();
  const filtered = rows.filter((row) => {
    if (query.kind && row.kind !== query.kind) return false;
    if (query.contactId && row.contactId !== query.contactId) return false;
    if (!matchesCreated(row.createdAt, query)) return false;
    if (!matchesUpdated(row.updatedAt, query)) return false;
    return matchesText(needle, [row.title, row.withWhom, row.location, row.notes]);
  });
  filtered.sort((left, right) => {
    if (query.sort === "starts") return compareTime(left.startsAt, right.startsAt, query.dir);
    if (query.sort === "created") return compareTime(left.createdAt, right.createdAt, query.dir);
    if (query.sort === "updated") return compareTime(left.updatedAt, right.updatedAt, query.dir);
    if (query.sort === "kind") return compareText(kindName(left.kind), kindName(right.kind), query.dir);
    if (query.sort === "with") return compareText(left.withWhom, right.withWhom, query.dir);
    return compareText(left.title, right.title, query.dir);
  });
  return filtered;
}

export function appointmentListHref(query: AppointmentListQuery, patch: Partial<AppointmentListQuery> = {}) {
  const next = { ...query, ...patch };
  return listHref("/admin/appointments", {
    ...sortEntries(next.sort, next.dir, "starts", "desc"),
    ...dateEntries(next),
    kind: next.kind,
    contact: next.contactId,
    q: next.q,
  });
}
