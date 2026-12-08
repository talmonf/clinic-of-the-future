import { DocumentFilters } from "@/components/admin/document-filters";
import { LinkedCell, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { Flash, ListHeader } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import {
  applyDocumentList,
  documentClusterLabel,
  documentListHref,
  documentListQuery,
  documentStatusLabel,
  type DocumentSort,
} from "@/lib/documents-list";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns: { key: DocumentSort; label: string }[] = [
  { key: "number", label: t.admin.number },
  { key: "title", label: t.admin.title },
  { key: "cluster", label: t.admin.cluster },
  { key: "status", label: t.admin.status },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: DocumentSort[] = ["number", "title", "cluster", "status"];

export default async function AdminIndexPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = documentListQuery(params);
  const rows = applyDocumentList(await getDb().select().from(documents), query);

  return (
    <div>
      <ListHeader title={t.nav.index}>{t.admin.workOrder}</ListHeader>
      <Flash {...flash} />
      <DocumentFilters query={query} />
      <RecordTable
        minWidth="min-w-[52rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={documentListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {rows.map((row) => {
          const href = `/admin/documents/${row.id}`;
          const cluster = row.cluster ? `${row.cluster}. ${documentClusterLabel(row.cluster)}` : "—";
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell href={href}>{row.number == null ? "—" : String(row.number).padStart(2, "0")}</LinkedCell>
              <LinkedCell href={href}>{row.title}</LinkedCell>
              <LinkedCell href={href}>{cluster}</LinkedCell>
              <LinkedCell href={href}>{documentStatusLabel(row.status)}</LinkedCell>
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
