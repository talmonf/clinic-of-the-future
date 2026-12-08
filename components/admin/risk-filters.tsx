"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";
import { riskListHref, type RiskListQuery } from "@/lib/risks-list";

export function RiskFilters({ query }: { query: RiskListQuery }) {
  const filtering = Boolean(query.q || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo);
  const clearHref = riskListHref(query, { createdFrom: "", createdTo: "", updatedFrom: "", updatedTo: "", q: "" });
  return (
    <ListFilterPanel
      action="/admin/risks"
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
            {t.admin.risk}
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
