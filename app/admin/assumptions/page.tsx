import { asc } from "drizzle-orm";
import { AssumptionFilters } from "@/components/admin/assumption-filters";
import { LinkedCell, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { CreateLink, Flash, ListHeader } from "@/components/admin/ui";
import {
  applyAssumptionList,
  assumptionCreateHref,
  assumptionListHref,
  assumptionListQuery,
  type AssumptionSort,
} from "@/lib/assumptions-list";
import { getDb } from "@/lib/db";
import { assumptions, documents } from "@/lib/db/schema";
import { t } from "@/lib/i18n";
import { formatWhen } from "@/lib/format";
import { nextSortDir } from "@/lib/list-query";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns: { key: AssumptionSort; label: string }[] = [
  { key: "statement", label: t.admin.statement },
  { key: "importance", label: t.admin.importance },
  { key: "certainty", label: t.admin.certainty },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: AssumptionSort[] = ["statement", "importance", "certainty"];

export default async function AssumptionsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = assumptionListQuery(params);
  const db = getDb();
  const [assumptionRows, docs] = await Promise.all([
    db.select().from(assumptions),
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
  ]);
  const rows = applyAssumptionList(assumptionRows, query);

  return (
    <div>
      <ListHeader title={t.nav.assumptions} action={<CreateLink href={assumptionCreateHref(query)} />} />
      <Flash {...flash} />
      <AssumptionFilters query={query} docs={docs} />
      <RecordTable
        minWidth="min-w-[48rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={assumptionListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {rows.map((row) => {
          const href = `/admin/assumptions/${row.id}`;
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell href={href}>{row.statement}</LinkedCell>
              <LinkedCell href={href}>{row.importance || "—"}</LinkedCell>
              <LinkedCell href={href}>{row.certainty || "—"}</LinkedCell>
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
