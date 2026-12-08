"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { documentClusters, documentListHref, type DocumentListQuery } from "@/lib/documents-list";
import { t } from "@/lib/i18n";
import { documentStatuses } from "@/lib/options";

export function DocumentFilters({ query }: { query: DocumentListQuery }) {
  const filtering = Boolean(
    query.q || query.cluster || query.status || query.kind || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo,
  );
  const clearHref = documentListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    cluster: "",
    status: "",
    kind: "",
    q: "",
  });
  return (
    <ListFilterPanel
      action="/admin"
      filtering={filtering}
      clearHref={clearHref}
      preserve={
        query.sort !== "number" || query.dir !== "asc" ? (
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
            {t.admin.cluster}
            <select name="cluster" defaultValue={query.cluster} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {documentClusters.map((cluster) => (
                <option key={cluster} value={cluster}>
                  {cluster}. {t.clusters[cluster]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.status}
            <select name="status" defaultValue={query.status} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {documentStatuses.map((status) => (
                <option key={status} value={status}>
                  {t.status[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.kind}
            <select name="kind" defaultValue={query.kind} className={inputClass}>
              <option value="">{t.admin.all}</option>
              <option value="master">{t.admin.masters}</option>
              <option value="derivative">{t.admin.derivatives}</option>
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.title}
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
