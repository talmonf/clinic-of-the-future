import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { MeetingFilters } from "@/components/admin/meeting-filters";
import { RescheduleMeeting } from "@/components/admin/reschedule-meeting";
import { CreateLink, Flash, ListHeader, quietClass, sectionTitleClass } from "@/components/admin/ui";
import { meetingDateArrived } from "@/lib/day-range";
import { getDb } from "@/lib/db";
import { contacts, meetingAttendees, meetings } from "@/lib/db/schema";
import { formatClock, formatDate, formatWhen, meetingOtherNames, splitJerusalemWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { meetingKindLabel } from "@/lib/meeting-label";
import { applyMeetingList, meetingListQuery, splitMeetingList, type MeetingListRow } from "@/lib/meetings-list";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns = [
  t.admin.date,
  t.admin.time,
  t.admin.subject,
  t.admin.meetingKind,
  t.admin.attendees,
  t.admin.createdOn,
  t.admin.updatedOn,
];

function MeetingCells({ row }: { row: MeetingListRow }) {
  const href = `/admin/meetings/${row.id}`;
  return (
    <>
      <td>
        <Link href={href} className="block px-4 py-3 whitespace-nowrap group-hover:bg-paper">
          {row.startsAt ? formatDate(row.startsAt) : t.admin.unscheduled}
        </Link>
      </td>
      <td>
        <Link href={href} className="block px-4 py-3 whitespace-nowrap group-hover:bg-paper">
          {row.startsAt ? formatClock(row.startsAt) : "—"}
        </Link>
      </td>
      <td>
        <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
          {row.title}
        </Link>
      </td>
      <td>
        <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
          {meetingKindLabel(row.kind) || "—"}
        </Link>
      </td>
      <td>
        <Link href={href} className="block px-4 py-3 text-muted group-hover:bg-paper">
          {row.attendees || "—"}
        </Link>
      </td>
      <td>
        <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
          {formatWhen(row.createdAt)}
        </Link>
      </td>
      <td>
        <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
          {formatWhen(row.updatedAt)}
        </Link>
      </td>
    </>
  );
}

function MeetingTable({ rows, planned }: { rows: MeetingListRow[]; planned?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className={`w-full border-collapse text-sm ${planned ? "min-w-[76rem]" : "min-w-[64rem]"}`}>
        <thead>
          <tr className="border-b border-line text-muted">
            {columns.map((label) => (
              <th key={label} className="px-4 py-3 text-start font-medium">
                {label}
              </th>
            ))}
            {planned ? <th className="px-4 py-3 text-start font-medium">{t.admin.action}</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const when = splitJerusalemWhen(row.startsAt);
            return (
              <tr key={row.id} className="group border-t border-line">
                <MeetingCells row={row} />
                {planned ? (
                  <td className="px-4 py-3 align-top group-hover:bg-paper">
                    <div className="flex flex-wrap items-start gap-2">
                      {meetingDateArrived(row.startsAt) ? (
                        <Link href={`/admin/meetings/${row.id}#report`} className={quietClass}>
                          {t.admin.reportMeeting}
                        </Link>
                      ) : null}
                      <RescheduleMeeting id={row.id} date={when.date} time={when.time} />
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MeetingSection({ title, rows, planned }: { title: string; rows: MeetingListRow[]; planned?: boolean }) {
  return (
    <section className="mt-10">
      <h2 className={sectionTitleClass}>{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t.admin.empty}</p>
      ) : (
        <div className="mt-4">
          <MeetingTable rows={rows} planned={planned} />
        </div>
      )}
    </section>
  );
}

export default async function MeetingsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = meetingListQuery(params);
  const db = getDb();
  const [meetingRows, attendeeRows, people] = await Promise.all([
    db
      .select({
        id: meetings.id,
        title: meetings.title,
        kind: meetings.kind,
        startsAt: meetings.startsAt,
        reportedAt: meetings.reportedAt,
        summary: meetings.summary,
        detailedSummary: meetings.detailedSummary,
        createdAt: meetings.createdAt,
        updatedAt: meetings.updatedAt,
        attendeesOther: meetings.attendeesOther,
      })
      .from(meetings),
    db
      .select({
        meetingId: meetingAttendees.meetingId,
        contactId: meetingAttendees.contactId,
        name: contacts.name,
      })
      .from(meetingAttendees)
      .innerJoin(contacts, eq(contacts.id, meetingAttendees.contactId)),
    db.select({ id: contacts.id, name: contacts.name }).from(contacts).orderBy(asc(contacts.name)),
  ]);

  const namesByMeeting = new Map<string, string[]>();
  const contactsByMeeting = new Map<string, string[]>();
  for (const attendee of attendeeRows) {
    const names = namesByMeeting.get(attendee.meetingId) ?? [];
    names.push(attendee.name);
    namesByMeeting.set(attendee.meetingId, names);
    const ids = contactsByMeeting.get(attendee.meetingId) ?? [];
    ids.push(attendee.contactId);
    contactsByMeeting.set(attendee.meetingId, ids);
  }

  const filtered = applyMeetingList(
    meetingRows.map((row) => {
      const names = [...(namesByMeeting.get(row.id) ?? [])].sort((left, right) => left.localeCompare(right, "he"));
      return {
        id: row.id,
        title: row.title,
        kind: row.kind,
        startsAt: row.startsAt,
        reportedAt: row.reportedAt,
        summary: row.summary,
        detailedSummary: row.detailedSummary,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        attendees: [...names, ...meetingOtherNames(row.attendeesOther)].join(", "),
        contactIds: contactsByMeeting.get(row.id) ?? [],
      };
    }),
    query,
  );
  const { planned, past } = splitMeetingList(filtered);

  return (
    <div>
      <ListHeader title={t.nav.meetings} action={<CreateLink href="/admin/meetings/new" />} />
      <Flash {...flash} />
      <MeetingFilters query={query} people={people} />
      <MeetingSection title={t.admin.plannedMeetings} rows={planned} planned />
      <MeetingSection title={t.admin.pastMeetings} rows={past} />
    </div>
  );
}
