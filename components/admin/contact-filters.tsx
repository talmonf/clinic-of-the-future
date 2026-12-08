"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { contactListHref, type ContactListQuery } from "@/lib/contacts-list";
import { t } from "@/lib/i18n";
import { contactCategories, contactStatuses } from "@/lib/options";

export function ContactFilters({ query }: { query: ContactListQuery }) {
  const filtering = Boolean(
    query.q || query.category || query.status || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo,
  );
  const clearHref = contactListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    category: "",
    status: "",
    q: "",
  });

  return (
    <ListFilterPanel
      action="/admin/contacts"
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
            {t.admin.contactCategory}
            <select name="category" defaultValue={query.category} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {contactCategories.map((category) => (
                <option key={category} value={category}>
                  {t.categories[category]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.status}
            <select name="status" defaultValue={query.status} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {contactStatuses.map((status) => (
                <option key={status} value={status}>
                  {t.contactStatus[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.public.name}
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
