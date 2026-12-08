"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { fileListHref, type FileListQuery } from "@/lib/files-list";
import { t } from "@/lib/i18n";

export function FileFilters({
  query,
  meetings,
}: {
  query: FileListQuery;
  meetings: { id: string; title: string }[];
}) {
  const filtering = Boolean(query.q || query.meetingId || query.createdFrom || query.createdTo);
  const clearHref = fileListHref(query, { meetingId: "", q: "", createdFrom: "", createdTo: "" });
  return (
    <ListFilterPanel
      action="/admin/files"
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
            {t.admin.fileName}
            <input name="q" defaultValue={query.q} className={inputClass} />
          </label>
          <DateRangeFilter
            label={t.admin.uploadedOn}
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
