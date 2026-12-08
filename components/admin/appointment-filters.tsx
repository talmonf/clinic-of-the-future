"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { appointmentListHref, type AppointmentListQuery } from "@/lib/appointments-list";
import { t } from "@/lib/i18n";
import { appointmentKinds } from "@/lib/options";

export function AppointmentFilters({
  query,
  people,
}: {
  query: AppointmentListQuery;
  people: { id: string; name: string }[];
}) {
  const filtering = Boolean(
    query.q || query.kind || query.contactId || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo,
  );
  const clearHref = appointmentListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    kind: "",
    contactId: "",
    q: "",
  });
  return (
    <ListFilterPanel
      action="/admin/appointments"
      filtering={filtering}
      clearHref={clearHref}
      preserve={
        query.sort !== "starts" || query.dir !== "desc" ? (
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
            {t.admin.kind}
            <select name="kind" defaultValue={query.kind} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {appointmentKinds.map((kind) => (
                <option key={kind} value={kind}>
                  {t.appointmentKind[kind]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.linkedContact}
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
