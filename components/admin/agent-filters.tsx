"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { agentListHref, type AgentListQuery } from "@/lib/agents-list";
import { t } from "@/lib/i18n";

export function AgentFilters({ query }: { query: AgentListQuery }) {
  const filtering = Boolean(query.q || query.active || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo);
  const clearHref = agentListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    active: "",
    q: "",
  });
  return (
    <ListFilterPanel
      action="/admin/agents"
      filtering={filtering}
      clearHref={clearHref}
      preserve={
        query.sort !== "created" || query.dir !== "desc" ? (
          <>
            <input type="hidden" name="sort" value={query.sort} />
            <input type="hidden" name="dir" value={query.dir} />
          </>
        ) : null
      }
    >
      {(attempted) => (
        <>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.status}
            <select name="active" defaultValue={query.active} className={inputClass}>
              <option value="">{t.admin.all}</option>
              <option value="yes">{t.admin.agentActive}</option>
              <option value="no">{t.admin.agentInactive}</option>
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.agentName}
            <input name="q" defaultValue={query.q} className={inputClass} />
          </label>
          <DateRangeFilter
            label={t.admin.createdOn}
            fromName="createdFrom"
            toName="createdTo"
            from={query.createdFrom}
            to={query.createdTo}
            attempted={attempted}
          />
          <DateRangeFilter
            label={t.admin.updatedOn}
            fromName="updatedFrom"
            toName="updatedTo"
            from={query.updatedFrom}
            to={query.updatedTo}
            attempted={attempted}
          />
        </>
      )}
    </ListFilterPanel>
  );
}
