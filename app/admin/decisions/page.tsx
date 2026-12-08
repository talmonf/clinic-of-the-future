import { asc, desc } from "drizzle-orm";
import { DecisionFilters } from "@/components/admin/decision-filters";
import { LinkedCell, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { CreateLink, Flash, ListHeader } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { decisions, documents, meetings } from "@/lib/db/schema";
import {
  applyDecisionList,
  decisionCreateHref,
  decisionListHref,
  decisionListQuery,
  type DecisionSort,
} from "@/lib/decisions-list";
import { formatDay, formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns: { key: DecisionSort; label: string }[] = [
  { key: "subject", label: t.admin.subject },
  { key: "decided", label: t.admin.date },
  { key: "owner", label: t.admin.owner },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: DecisionSort[] = ["subject", "owner"];

export default async function DecisionsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = decisionListQuery(params);
  const db = getDb();
  const [decisionRows, docs, meetingRows] = await Promise.all([
    db.select().from(decisions),
    db.select({ id: documents.id, number: documents.number, title: documents.title }).from(documents).orderBy(asc(documents.number)),
    db.select({ id: meetings.id, title: meetings.title }).from(meetings).orderBy(desc(meetings.createdAt)),
  ]);
  const rows = applyDecisionList(decisionRows, query);

  return (
    <div>
      <ListHeader title={t.nav.decisions} action={<CreateLink href={decisionCreateHref(query)} />} />
      <Flash {...flash} />
      <DecisionFilters query={query} docs={docs} meetings={meetingRows} />
      <RecordTable
        minWidth="min-w-[48rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={decisionListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {rows.map((row) => {
          const href = `/admin/decisions/${row.id}`;
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell href={href}>{row.subject}</LinkedCell>
              <LinkedCell href={href}>{formatDay(row.decidedOn)}</LinkedCell>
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
