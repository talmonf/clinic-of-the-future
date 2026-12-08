"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { decisionListHref, type DecisionListQuery } from "@/lib/decisions-list";
import { t } from "@/lib/i18n";

export function DecisionFilters({
  query,
  docs,
  meetings,
}: {
  query: DecisionListQuery;
  docs: { id: string; number: number | null; title: string }[];
  meetings: { id: string; title: string }[];
}) {
  const filtering = Boolean(
    query.q || query.meetingId || query.documentId || query.createdFrom || query.createdTo || query.updatedFrom || query.updatedTo,
  );
  const clearHref = decisionListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    meetingId: "",
    documentId: "",
    q: "",
  });
  return (
    <ListFilterPanel
      action="/admin/decisions"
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
            {t.admin.meeting}
            <select name="meeting" defaultValue={query.meetingId} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {meetings.map((meeting) => (
                <option key={meeting.id} value={meeting.id}>
                  {meeting.title}
                </option>
              ))}
            </select>
          </label>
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
            {t.admin.subject}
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
