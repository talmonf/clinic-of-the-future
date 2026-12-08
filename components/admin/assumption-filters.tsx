"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { assumptionListHref, type AssumptionListQuery } from "@/lib/assumptions-list";
import { t } from "@/lib/i18n";

export function AssumptionFilters({
  query,
  docs,
}: {
  query: AssumptionListQuery;
  docs: { id: string; number: number | null; title: string }[];
}) {
  const filtering = Boolean(query.q || query.documentId || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo);
  const clearHref = assumptionListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    documentId: "",
    q: "",
  });
  return (
    <ListFilterPanel
      action="/admin/assumptions"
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
            {t.admin.document}
            <select name="document" defaultValue={query.documentId} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {docs.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.number ? `${String(doc.number).padStart(2, "0")} · ` : ""}
                  {doc.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.statement}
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
