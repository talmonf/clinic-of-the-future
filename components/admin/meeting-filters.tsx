"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";
import { meetingListHref, type MeetingListQuery } from "@/lib/meetings-list";

export function MeetingFilters({
  query,
  people,
}: {
  query: MeetingListQuery;
  people: { id: string; name: string }[];
}) {
  const filtering = Boolean(query.q || query.contactId || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo);
  const clearHref = meetingListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    contactId: "",
    q: "",
  });

  return (
    <ListFilterPanel
      action="/admin/meetings"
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
            {t.nav.contacts}
            <select name="contact" defaultValue={query.contactId} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.description}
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
