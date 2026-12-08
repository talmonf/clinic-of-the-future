"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { auditListHref, type AuditListQuery } from "@/lib/audit-list";
import { t } from "@/lib/i18n";

export function AuditFilters({ query }: { query: AuditListQuery }) {
  const filtering = Boolean(query.q || query.createdFrom || query.createdTo);
  const clearHref = auditListHref(query, { q: "", createdFrom: "", createdTo: "" });
  return (
    <ListFilterPanel
      action="/admin/audit"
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
            {t.admin.summary}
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
        </>
      )}
    </ListFilterPanel>
  );
}
