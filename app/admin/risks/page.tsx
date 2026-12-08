import { RiskFilters } from "@/components/admin/risk-filters";
import { LinkedCell, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { CreateLink, Flash, ListHeader } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { risks } from "@/lib/db/schema";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { feedback, type SearchParams } from "@/lib/page";
import { applyRiskList, riskListHref, riskListQuery, type RiskSort } from "@/lib/risks-list";
import { requireUser } from "@/lib/session";

const columns: { key: RiskSort; label: string }[] = [
  { key: "risk", label: t.admin.risk },
  { key: "probability", label: t.admin.probability },
  { key: "impact", label: t.admin.impact },
  { key: "owner", label: t.admin.owner },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: RiskSort[] = ["risk", "probability", "impact", "owner"];

export default async function RisksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = riskListQuery(params);
  const rows = applyRiskList(await getDb().select().from(risks), query);

  return (
    <div>
      <ListHeader title={t.nav.risks} action={<CreateLink href="/admin/risks/new" />} />
      <Flash {...flash} />
      <RiskFilters query={query} />
      <RecordTable
        minWidth="min-w-[52rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={riskListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {rows.map((row) => {
          const href = `/admin/risks/${row.id}`;
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell href={href}>{row.risk}</LinkedCell>
              <LinkedCell href={href}>{row.probability || "—"}</LinkedCell>
              <LinkedCell href={href}>{row.impact || "—"}</LinkedCell>
              <LinkedCell href={href}>{row.ownerName || "—"}</LinkedCell>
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
