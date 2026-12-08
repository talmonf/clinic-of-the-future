import { desc } from "drizzle-orm";
import { AuditFilters } from "@/components/admin/audit-filters";
import { RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { ListHeader } from "@/components/admin/ui";
import { applyAuditList, auditListHref, auditListQuery, type AuditSort } from "@/lib/audit-list";
import { getDb } from "@/lib/db";
import { auditEvents } from "@/lib/db/schema";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns: { key: AuditSort; label: string }[] = [
  { key: "created", label: t.admin.createdOn },
  { key: "action", label: t.admin.action },
  { key: "summary", label: t.admin.summary },
  { key: "actor", label: t.admin.actor },
];

const ascendingFirst: AuditSort[] = ["action", "summary", "actor"];

export default async function AuditPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const query = auditListQuery(params);
  const latest = await getDb().select().from(auditEvents).orderBy(desc(auditEvents.createdAt)).limit(200);
  const rows = applyAuditList(latest, query);

  return (
    <div>
      <ListHeader title={t.nav.audit} />
      <AuditFilters query={query} />
      <RecordTable
        minWidth="min-w-[44rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={auditListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {rows.map((row) => (
          <tr key={row.id} className="border-t border-line">
            <td className="px-4 py-3 whitespace-nowrap">{formatWhen(row.createdAt)}</td>
            <td className="px-4 py-3">{row.action}</td>
            <td className="px-4 py-3">{row.summary}</td>
            <td className="px-4 py-3">{row.actorEmail || "—"}</td>
          </tr>
        ))}
      </RecordTable>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted">{t.admin.empty}</p> : null}
    </div>
  );
}
