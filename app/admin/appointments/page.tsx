import { asc } from "drizzle-orm";
import { AppointmentFilters } from "@/components/admin/appointment-filters";
import { LinkedCell, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { CreateLink, Flash, ListHeader } from "@/components/admin/ui";
import {
  applyAppointmentList,
  appointmentListHref,
  appointmentListQuery,
  type AppointmentSort,
} from "@/lib/appointments-list";
import { getDb } from "@/lib/db";
import { appointments, contacts } from "@/lib/db/schema";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns: { key: AppointmentSort; label: string }[] = [
  { key: "title", label: t.admin.title },
  { key: "kind", label: t.admin.kind },
  { key: "starts", label: t.admin.when },
  { key: "with", label: t.admin.withWhom },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: AppointmentSort[] = ["title", "kind", "with"];

export default async function AppointmentsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = appointmentListQuery(params);
  const db = getDb();
  const [appointmentRows, people] = await Promise.all([
    db.select().from(appointments),
    db.select({ id: contacts.id, name: contacts.name }).from(contacts).orderBy(asc(contacts.name)),
  ]);
  const rows = applyAppointmentList(appointmentRows, query);

  return (
    <div>
      <ListHeader title={t.nav.appointments} action={<CreateLink href="/admin/appointments/new" />}>
        {t.admin.appointmentHelp}
      </ListHeader>
      <Flash {...flash} />
      <AppointmentFilters query={query} people={people} />
      <RecordTable
        minWidth="min-w-[52rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={appointmentListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {rows.map((row) => {
          const href = `/admin/appointments/${row.id}`;
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell href={href}>{row.title}</LinkedCell>
              <LinkedCell href={href}>{t.appointmentKind[row.kind as keyof typeof t.appointmentKind]}</LinkedCell>
              <LinkedCell href={href}>{formatWhen(row.startsAt)}</LinkedCell>
              <LinkedCell href={href}>{row.withWhom || "—"}</LinkedCell>
              <LinkedCell href={href}>{formatWhen(row.createdAt)}</LinkedCell>
              <LinkedCell href={href}>{formatWhen(row.updatedAt)}</LinkedCell>
            </tr>
          );
        })}
      </RecordTable>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted">{t.admin.empty}</p> : null}
    </div>
  );
}
