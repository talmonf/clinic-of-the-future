"use client";

import { DateRangeFilter, ListFilterPanel } from "@/components/admin/list-filters";
import { inputClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";
import { meetingChoiceLabel } from "@/lib/meeting-label";
import { taskPriorities, taskStatuses } from "@/lib/options";
import { taskListHref, type TaskListQuery } from "@/lib/tasks-list";

export function TaskFilters({
  query,
  docs,
  meetings,
  contacts,
}: {
  query: TaskListQuery;
  docs: { id: string; number: number | null; title: string }[];
  meetings: { id: string; title: string; kind?: string | null; startsAt?: Date | null }[];
  contacts: { id: string; name: string }[];
}) {
  const filtering = Boolean(
    query.q ||
      query.status ||
      query.meetingId ||
      query.documentId ||
      query.assigneeId ||
      query.priority ||
      query.overdue ||
      query.createdFrom ||
      query.createdTo ||
      query.updatedFrom ||
      query.updatedTo,
  );
  const clearHref = taskListHref(query, {
    createdFrom: "",
    createdTo: "",
    updatedFrom: "",
    updatedTo: "",
    status: "",
    meetingId: "",
    documentId: "",
    assigneeId: "",
    priority: "",
    overdue: "",
    q: "",
  });
  return (
    <ListFilterPanel
      action="/admin/tasks"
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
            <select name="status" defaultValue={query.status} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {taskStatuses.map((status) => (
                <option key={status} value={status}>
                  {t.taskStatus[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.priority}
            <select name="priority" defaultValue={query.priority} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {taskPriorities.map((priority) => (
                <option key={priority} value={priority}>
                  {t.taskPriority[priority]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.assignee}
            <select name="assignee" defaultValue={query.assigneeId} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.overdue}
            <select name="overdue" defaultValue={query.overdue} className={inputClass}>
              <option value="">{t.admin.all}</option>
              <option value="1">{t.admin.overdue}</option>
            </select>
          </label>
          <label className="block min-w-48 flex-1 text-sm text-muted">
            {t.admin.meetingKind}
            <select name="meeting" defaultValue={query.meetingId} className={inputClass}>
              <option value="">{t.admin.all}</option>
              {meetings.map((meeting) => (
                <option key={meeting.id} value={meeting.id}>
                  {meetingChoiceLabel(meeting)}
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
