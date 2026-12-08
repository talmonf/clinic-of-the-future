import { AgentFilters } from "@/components/admin/agent-filters";
import { LinkedCell, RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { CreateLink, Flash, ListHeader } from "@/components/admin/ui";
import { applyAgentList, agentListHref, agentListQuery, type AgentSort } from "@/lib/agents-list";
import { getDb } from "@/lib/db";
import { aiAgents } from "@/lib/db/schema";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns: { key: AgentSort; label: string }[] = [
  { key: "name", label: t.admin.agentName },
  { key: "slug", label: t.admin.agentSlug },
  { key: "active", label: t.admin.status },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

const ascendingFirst: AgentSort[] = ["name", "slug", "active"];

export default async function AgentsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = agentListQuery(params);
  const rows = applyAgentList(await getDb().select().from(aiAgents), query);

  return (
    <div>
      <ListHeader title={t.nav.agents} action={<CreateLink href="/admin/agents/new" />}>
        {t.admin.aiHelp}
      </ListHeader>
      <Flash {...flash} />
      <AgentFilters query={query} />
      <RecordTable
        minWidth="min-w-[44rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={agentListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {rows.map((row) => {
          const href = `/admin/agents/${row.id}`;
          return (
            <tr key={row.id} className="group border-t border-line">
              <LinkedCell href={href}>{row.name}</LinkedCell>
              <LinkedCell href={href}>{row.slug}</LinkedCell>
              <LinkedCell href={href}>{row.active ? t.admin.agentActive : t.admin.agentInactive}</LinkedCell>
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
