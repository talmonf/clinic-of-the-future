import Link from "next/link";
import { saveAssumption, saveDecision, saveRisk } from "@/lib/actions/logs";
import { saveAppointment } from "@/lib/actions/appointments";
import { saveContact } from "@/lib/actions/contacts";
import { saveMeeting, importTranscript } from "@/lib/actions/meetings";
import { saveTask } from "@/lib/actions/tasks";
import { saveAgent } from "@/lib/actions/agents";
import { DayField } from "@/components/admin/day-field";
import { TaskStatusFields } from "@/components/admin/task-status-fields";
import { MeetingAttendees, MeetingWhenFields } from "@/components/admin/meeting-fields";
import { splitJerusalemWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { meetingChoiceLabel } from "@/lib/meeting-label";
import { appointmentKinds, contactCategories, contactStatuses, documentActions, meetingKinds, taskPriorities } from "@/lib/options";
import { SubmitButton } from "@/components/submit-button";
import { FileButton } from "@/components/admin/file-button";
import { ChannelGroup } from "@/components/admin/contact-channels";
import { Field, LevelInput, inputClass } from "@/components/admin/ui";
import { addressLabels, birthdayToDisplay, emailLabels, phoneLabels, urlLabels, type ContactFormValues } from "@/lib/contact-details";

type DocOption = { id: string; number: number | null; title: string };
type Named = { id: string; title: string };
type MeetingOption = Named & { kind?: string | null; startsAt?: Date | null };

function docLabel(doc: DocOption) {
  return `${doc.number ? String(doc.number).padStart(2, "0") + " · " : ""}${doc.title}`;
}

function DocSelect({ docs, selected }: { docs: DocOption[]; selected?: string | null }) {
  return (
    <select name="documentId" defaultValue={selected ?? ""} className={inputClass}>
      <option value="">{t.admin.none}</option>
      {docs.map((doc) => (
        <option key={doc.id} value={doc.id}>
          {docLabel(doc)}
        </option>
      ))}
    </select>
  );
}

function MeetingSelect({ meetings, selected }: { meetings: MeetingOption[]; selected?: string | null }) {
  return (
    <select name="meetingId" defaultValue={selected ?? ""} className={inputClass}>
      <option value="">{t.admin.none}</option>
      {meetings.map((meeting) => (
        <option key={meeting.id} value={meeting.id}>
          {meetingChoiceLabel(meeting)}
        </option>
      ))}
    </select>
  );
}

function AssigneeSelect({
  contacts,
  selected,
  unmatchedName,
}: {
  contacts: { id: string; name: string }[];
  selected?: string | null;
  unmatchedName?: string;
}) {
  return (
    <>
      <select name="assigneeContactId" defaultValue={selected ?? ""} className={inputClass}>
        <option value="">{t.admin.none}</option>
        {contacts.map((contact) => (
          <option key={contact.id} value={contact.id}>
            {contact.name}
          </option>
        ))}
      </select>
      {!selected && unmatchedName ? (
        <span className="mt-1 block text-sm text-muted">
          {t.admin.assigneeNotContact}: {unmatchedName}
        </span>
      ) : null}
    </>
  );
}

function PrioritySelect({ selected }: { selected?: string | null }) {
  return (
    <select name="priority" defaultValue={selected ?? ""} className={inputClass}>
      <option value="">{t.admin.none}</option>
      {taskPriorities.map((priority) => (
        <option key={priority} value={priority}>
          {t.taskPriority[priority]}
        </option>
      ))}
    </select>
  );
}

function DocumentActionSelect({ selected }: { selected?: string | null }) {
  return (
    <select name="documentAction" defaultValue={selected ?? ""} className={inputClass}>
      <option value="">{t.admin.none}</option>
      {documentActions.map((action) => (
        <option key={action} value={action}>
          {t.documentAction[action]}
        </option>
      ))}
    </select>
  );
}

export function DecisionForm({
  decision,
  docs,
  meetings,
  preset,
}: {
  decision?: {
    id: string;
    decidedOn: string | null;
    subject: string;
    decision: string;
    rationale: string;
    implication: string;
    ownerName: string;
    meetingId: string | null;
    documentId: string | null;
  };
  docs: DocOption[];
  meetings: Named[];
  preset?: { meetingId?: string | null; documentId?: string | null };
}) {
  return (
    <form action={saveDecision} className="grid gap-4">
      {decision ? <input type="hidden" name="id" value={decision.id} /> : null}
      <Field label={t.admin.date}>
        <DayField name="decidedOn" defaultValue={decision?.decidedOn} />
      </Field>
      <Field label={t.admin.subject}>
        <input name="subject" required defaultValue={decision?.subject ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.decision}>
        <textarea name="decision" required defaultValue={decision?.decision ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.rationale}>
        <textarea name="rationale" defaultValue={decision?.rationale ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.implication}>
        <textarea name="implication" defaultValue={decision?.implication ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.owner}>
        <input name="ownerName" defaultValue={decision?.ownerName ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.meeting}>
        <MeetingSelect meetings={meetings} selected={decision?.meetingId ?? preset?.meetingId} />
      </Field>
      <Field label={t.admin.document}>
        <DocSelect docs={docs} selected={decision?.documentId ?? preset?.documentId} />
      </Field>
      <SubmitButton>{decision ? t.admin.save : t.admin.create}</SubmitButton>
    </form>
  );
}

export function AssumptionForm({
  row,
  docs,
  presetDocumentId,
}: {
  row?: {
    id: string;
    statement: string;
    importance: string;
    certainty: string;
    howToTest: string;
    finding: string;
    decisionText: string;
    documentId: string | null;
  };
  docs: DocOption[];
  presetDocumentId?: string | null;
}) {
  return (
    <form action={saveAssumption} className="grid gap-4">
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <Field label={t.admin.statement}>
        <textarea name="statement" required defaultValue={row?.statement ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.importance}>
        <LevelInput name="importance" defaultValue={row?.importance} />
      </Field>
      <Field label={t.admin.certainty}>
        <LevelInput name="certainty" defaultValue={row?.certainty} />
      </Field>
      <Field label={t.admin.howToTest}>
        <textarea name="howToTest" defaultValue={row?.howToTest ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.finding}>
        <textarea name="finding" defaultValue={row?.finding ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.decision}>
        <textarea name="decisionText" defaultValue={row?.decisionText ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.document}>
        <DocSelect docs={docs} selected={row?.documentId ?? presetDocumentId} />
      </Field>
      <SubmitButton>{row ? t.admin.save : t.admin.create}</SubmitButton>
    </form>
  );
}

export function RiskForm({
  row,
}: {
  row?: {
    id: string;
    risk: string;
    probability: string;
    impact: string;
    prevention: string;
    response: string;
    ownerName: string;
  };
}) {
  return (
    <form action={saveRisk} className="grid gap-4">
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <Field label={t.admin.risk}>
        <textarea name="risk" required defaultValue={row?.risk ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.probability}>
        <LevelInput name="probability" defaultValue={row?.probability} />
      </Field>
      <Field label={t.admin.impact}>
        <LevelInput name="impact" defaultValue={row?.impact} />
      </Field>
      <Field label={t.admin.prevention}>
        <textarea name="prevention" defaultValue={row?.prevention ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.response}>
        <textarea name="response" defaultValue={row?.response ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.owner}>
        <input name="ownerName" defaultValue={row?.ownerName ?? ""} className={inputClass} />
      </Field>
      <SubmitButton>{row ? t.admin.save : t.admin.create}</SubmitButton>
    </form>
  );
}

const sectionClass = "rounded-lg border border-line bg-card p-4";

export function MeetingForm({
  row,
  docs,
  contacts,
  attendeeIds = [],
  returnTo,
  canReport = false,
}: {
  row?: {
    id: string;
    title: string;
    startsAt: Date | null;
    kind: string | null;
    documentId: string | null;
    agenda: string;
    prepQuestions: string;
    discussion: string;
    clarifications: string;
    gaps: string;
    summary: string;
    detailedSummary: string;
    attendeesOther: string;
    transcript: string;
  };
  docs: DocOption[];
  contacts: { id: string; name: string }[];
  attendeeIds?: string[];
  returnTo?: string;
  canReport?: boolean;
}) {
  const when = splitJerusalemWhen(row?.startsAt);
  return (
    <form action={saveMeeting} className="grid gap-4">
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      {!row ? <p className="text-sm leading-6 text-muted">{t.admin.meetingAfterCreate}</p> : null}
      <details open className={sectionClass}>
        <summary className="cursor-pointer">{t.admin.basic}</summary>
        <div className="mt-4 grid gap-4">
          <MeetingWhenFields date={when.date} time={when.time} />
          <Field label={t.admin.meetingKind}>
            <select name="kind" defaultValue={row ? (row.kind ?? "") : "work"} className={inputClass}>
              {row && !row.kind ? <option value="">{t.admin.none}</option> : null}
              {meetingKinds.map((kind) => (
                <option key={kind} value={kind}>
                  {t.meetingKind[kind]}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.admin.purpose}>
            <textarea name="agenda" defaultValue={row?.agenda ?? ""} className={inputClass} />
          </Field>
          <MeetingAttendees contacts={contacts} selectedIds={attendeeIds} other={row?.attendeesOther ?? ""} />
          <Field label={t.admin.subject}>
            <input name="title" required defaultValue={row?.title ?? ""} className={inputClass} />
          </Field>
          <Field label={t.admin.briefSummary}>
            <textarea name="summary" defaultValue={row?.summary ?? ""} className={inputClass} />
          </Field>
        </div>
      </details>
      <details className={sectionClass}>
        <summary className="cursor-pointer">{t.admin.advanced}</summary>
        <div className="mt-4 grid gap-4">
          <Field label={t.admin.meetingCategory}>
            <DocSelect docs={docs} selected={row?.documentId} />
          </Field>
          <Field label={t.admin.detailedSummary}>
            <textarea name="detailedSummary" defaultValue={row?.detailedSummary ?? ""} className={`${inputClass} min-h-32`} />
          </Field>
          <Field label={t.admin.transcript}>
            <textarea name="transcript" defaultValue={row?.transcript ?? ""} className={`${inputClass} min-h-40`} />
          </Field>
          <input type="hidden" name="prepQuestions" value={row?.prepQuestions ?? ""} />
          <input type="hidden" name="discussion" value={row?.discussion ?? ""} />
          <input type="hidden" name="clarifications" value={row?.clarifications ?? ""} />
          <input type="hidden" name="gaps" value={row?.gaps ?? ""} />
        </div>
      </details>
      <div id={canReport ? "report" : undefined} className="scroll-mt-24 grid gap-3">
        {canReport ? (
          <>
            <p className="text-sm leading-6 text-muted">{t.admin.reportMeetingHelp}</p>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="tookPlace" value="1" defaultChecked />
              {t.admin.tookPlace}
            </label>
          </>
        ) : null}
        <SubmitButton>{row ? t.admin.save : t.admin.create}</SubmitButton>
      </div>
    </form>
  );
}

export function TranscriptImport({ meetingId }: { meetingId: string }) {
  return (
    <form action={importTranscript} className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-card p-5">
      <input type="hidden" name="id" value={meetingId} />
      <p className="basis-full text-sm text-muted">{t.admin.transcriptFile}</p>
      <FileButton name="file" accept=".txt,.md,.vtt,.srt,text/plain" required />
      <SubmitButton>{t.admin.importTranscript}</SubmitButton>
      <p className="basis-full text-sm text-muted">{t.admin.transcriptFileHelp}</p>
    </form>
  );
}

export function AppointmentForm({
  row,
  contacts,
}: {
  row?: {
    id: string;
    title: string;
    startsAt: Date | null;
    endsAt: Date | null;
    kind: string;
    withWhom: string;
    location: string;
    notes: string;
    contactId: string | null;
  };
  contacts: { id: string; name: string }[];
}) {
  return (
    <form action={saveAppointment} className="grid gap-4">
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <Field label={t.admin.title}>
        <input name="title" required defaultValue={row?.title ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.kind}>
        <select name="kind" defaultValue={row?.kind ?? "other"} className={inputClass}>
          {appointmentKinds.map((kind) => (
            <option key={kind} value={kind}>
              {t.appointmentKind[kind]}
            </option>
          ))}
        </select>
      </Field>
      <div>
        <p className="text-sm text-muted">{t.admin.when}</p>
        <div className="mt-1">
          <MeetingWhenFields
            date={splitJerusalemWhen(row?.startsAt).date}
            time={splitJerusalemWhen(row?.startsAt).time}
            dateName="startsDate"
            timeName="startsTime"
          />
        </div>
      </div>
      <div>
        <p className="text-sm text-muted">{t.admin.ends}</p>
        <div className="mt-1">
          <MeetingWhenFields
            date={splitJerusalemWhen(row?.endsAt).date}
            time={splitJerusalemWhen(row?.endsAt).time}
            dateName="endsDate"
            timeName="endsTime"
          />
        </div>
      </div>
      <Field label={t.admin.withWhom}>
        <input name="withWhom" defaultValue={row?.withWhom ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.location}>
        <input name="location" defaultValue={row?.location ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.linkedContact}>
        <select name="contactId" defaultValue={row?.contactId ?? ""} className={inputClass}>
          <option value="">{t.admin.none}</option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t.admin.notes}>
        <textarea name="notes" defaultValue={row?.notes ?? ""} className={inputClass} />
      </Field>
      <SubmitButton>{row ? t.admin.save : t.admin.create}</SubmitButton>
    </form>
  );
}

function FormSection({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="rounded-lg border border-line bg-card px-4 py-3" {...(open ? { open: true } : {})}>
      <summary className="cursor-pointer text-sm font-medium text-ink">{title}</summary>
      <div className="mt-4 grid gap-4 border-t border-line pt-4">{children}</div>
    </details>
  );
}

function ofKind(row: ContactFormValues | undefined, kind: ContactFormValues["channels"][number]["kind"]) {
  return (row?.channels ?? []).filter((channel) => channel.kind === kind);
}

export function ContactForm({ row }: { row?: ContactFormValues }) {
  return (
    <form action={saveContact} className="grid gap-3">
      {row?.id ? <input type="hidden" name="id" value={row.id} /> : null}
      {row?.googleResourceName ? (
        <input type="hidden" name="googleResourceName" value={row.googleResourceName} />
      ) : null}
      <FormSection title={t.admin.contactSectionMain} open>
        <Field label={t.public.name}>
          <input name="name" required defaultValue={row?.name ?? ""} className={inputClass} />
        </Field>
        <Field label={t.admin.clinicConnection}>
          <textarea name="clinicConnection" defaultValue={row?.clinicConnection ?? ""} className={inputClass} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.admin.givenNameHe}>
            <input name="givenNameHe" defaultValue={row?.givenNameHe ?? ""} className={inputClass} />
          </Field>
          <Field label={t.admin.familyNameHe}>
            <input name="familyNameHe" defaultValue={row?.familyNameHe ?? ""} className={inputClass} />
          </Field>
          <Field label={t.admin.givenNameEn}>
            <input name="givenNameEn" defaultValue={row?.givenNameEn ?? ""} dir="ltr" className={inputClass} />
          </Field>
          <Field label={t.admin.familyNameEn}>
            <input name="familyNameEn" defaultValue={row?.familyNameEn ?? ""} dir="ltr" className={inputClass} />
          </Field>
        </div>
        <Field label={t.admin.contactCategory}>
          <select name="category" defaultValue={row?.category ?? "stakeholder"} className={inputClass}>
            {contactCategories.map((category) => (
              <option key={category} value={category}>
                {t.categories[category]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.admin.status}>
          <select name="contactStatus" defaultValue={row?.contactStatus ?? "new"} className={inputClass}>
            {contactStatuses.map((status) => (
              <option key={status} value={status}>
                {t.contactStatus[status]}
              </option>
            ))}
          </select>
        </Field>
      </FormSection>
      <FormSection title={t.admin.contactSectionReach}>
        <ChannelGroup
          title={t.public.email}
          kind="email"
          rows={ofKind(row, "email")}
          addLabel={t.admin.addEmail}
          labelCaption={t.admin.fieldLabel}
          valueCaption={t.public.email}
          presets={emailLabels}
          defaultLabel="work"
          valueDir="ltr"
          valueType="email"
        />
        <ChannelGroup
          title={t.admin.phone}
          kind="phone"
          rows={ofKind(row, "phone")}
          addLabel={t.admin.addPhone}
          labelCaption={t.admin.fieldLabel}
          valueCaption={t.admin.phone}
          presets={phoneLabels}
          defaultLabel="mobile"
          valueDir="ltr"
          valueType="tel"
        />
        <ChannelGroup
          title={t.admin.link}
          kind="url"
          rows={ofKind(row, "url")}
          addLabel={t.admin.addUrl}
          labelCaption={t.admin.fieldLabel}
          valueCaption={t.admin.link}
          presets={urlLabels}
          defaultLabel="website"
          valueDir="ltr"
        />
      </FormSection>
      <FormSection title={t.admin.contactSectionOrganization}>
        <Field label={t.admin.organization}>
          <input name="organization" defaultValue={row?.organization ?? ""} className={inputClass} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.admin.jobTitle}>
            <input name="jobTitle" defaultValue={row?.jobTitle ?? ""} className={inputClass} />
          </Field>
          <Field label={t.admin.department}>
            <input name="department" defaultValue={row?.department ?? ""} className={inputClass} />
          </Field>
        </div>
        <ChannelGroup
          title={t.admin.extraOrganizations}
          kind="organization"
          rows={ofKind(row, "organization")}
          addLabel={t.admin.addOrganization}
          labelCaption={t.admin.jobTitle}
          valueCaption={t.admin.organization}
        />
      </FormSection>
      <FormSection title={t.admin.contactSectionAddress}>
        <ChannelGroup
          kind="address"
          rows={ofKind(row, "address")}
          addLabel={t.admin.addAddress}
          labelCaption={t.admin.fieldLabel}
          valueCaption={t.admin.contactSectionAddress}
          presets={addressLabels}
          defaultLabel="work"
          multiline
        />
      </FormSection>
      <FormSection title={t.admin.contactSectionDates}>
        <Field label={t.admin.birthday}>
          <input
            name="birthday"
            defaultValue={birthdayToDisplay(row?.birthday ?? "")}
            placeholder="dd/mm/yyyy"
            dir="ltr"
            className={inputClass}
          />
        </Field>
        <ChannelGroup
          title={t.admin.significantDates}
          kind="event"
          rows={ofKind(row, "event")}
          addLabel={t.admin.addDate}
          labelCaption={t.admin.occasion}
          valueCaption={t.admin.date}
          valueDir="ltr"
        />
      </FormSection>
      <FormSection title={t.admin.contactSectionPlanning}>
        <Field label={t.admin.contribution}>
          <textarea name="contribution" defaultValue={row?.contribution ?? ""} className={inputClass} />
        </Field>
        <Field label={t.admin.mutualValue}>
          <textarea name="mutualValue" defaultValue={row?.mutualValue ?? ""} className={inputClass} />
        </Field>
        <Field label={t.admin.nextAction}>
          <input name="nextAction" defaultValue={row?.nextAction ?? ""} className={inputClass} />
        </Field>
        <Field label={t.admin.message}>
          <textarea name="message" defaultValue={row?.message ?? ""} className={inputClass} />
        </Field>
      </FormSection>
      <FormSection title={t.admin.contactSectionOther}>
        <ChannelGroup
          title={t.admin.relatedPeople}
          kind="relation"
          rows={ofKind(row, "relation")}
          addLabel={t.admin.addRelation}
          labelCaption={t.admin.relationType}
          valueCaption={t.public.name}
        />
        <ChannelGroup
          title={t.admin.chatHandles}
          kind="chat"
          rows={ofKind(row, "chat")}
          addLabel={t.admin.addChat}
          labelCaption={t.admin.chatProtocol}
          valueCaption={t.admin.chatHandles}
          valueDir="ltr"
        />
        <ChannelGroup
          title={t.admin.customFields}
          kind="custom"
          rows={ofKind(row, "custom")}
          addLabel={t.admin.addCustom}
          labelCaption={t.admin.customFieldName}
          valueCaption={t.admin.details}
        />
      </FormSection>
      <SubmitButton>{row?.id ? t.admin.save : t.admin.create}</SubmitButton>
    </form>
  );
}

export function TaskForm({
  row,
  docs,
  meetings,
  preset,
  contacts,
  addedBy,
  returnTo,
}: {
  row?: {
    id: string;
    title: string;
    details: string;
    status: string;
    percentComplete: number | null;
    ownerName: string;
    assigneeContactId: string | null;
    dueOn: string | null;
    priority: string | null;
    documentAction: string | null;
    documentId: string | null;
    meetingId: string | null;
  };
  docs: DocOption[];
  meetings: MeetingOption[];
  preset?: { meetingId?: string | null; documentId?: string | null };
  contacts: { id: string; name: string }[];
  addedBy: string;
  returnTo: string;
}) {
  const newMeetingHref = `/admin/meetings/new?returnTo=${encodeURIComponent(returnTo)}`;
  return (
    <form action={saveTask} className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border border-line bg-paper-2 p-4 md:grid-cols-2 [&_textarea]:min-h-0">
      {row ? <input type="hidden" name="id" value={row.id} className="hidden" /> : null}
      <Field label={t.admin.title}>
        <input name="title" required defaultValue={row?.title ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.details}>
        <textarea name="details" rows={2} defaultValue={row?.details ?? ""} className={inputClass} />
      </Field>
      <TaskStatusFields status={row?.status} percentComplete={row?.percentComplete} />
      <Field label={t.admin.assignee}>
        <AssigneeSelect
          contacts={contacts}
          selected={row?.assigneeContactId}
          unmatchedName={row?.ownerName}
        />
      </Field>
      <Field label={t.admin.priority}>
        <PrioritySelect selected={row?.priority} />
      </Field>
      <Field label={t.admin.due}>
        <DayField name="dueOn" defaultValue={row?.dueOn} />
      </Field>
      <Field label={t.admin.document}>
        <DocSelect docs={docs} selected={row?.documentId ?? preset?.documentId} />
      </Field>
      <Field label={t.admin.writeOrUpdate}>
        <DocumentActionSelect selected={row?.documentAction} />
      </Field>
      <Field label={t.admin.meetingKind}>
        <MeetingSelect meetings={meetings} selected={row?.meetingId ?? preset?.meetingId} />
        <Link href={newMeetingHref} className="mt-1 inline-block text-sm text-olive underline-offset-4 hover:underline">
          {t.admin.newMeeting}
        </Link>
      </Field>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SubmitButton>{row ? t.admin.save : t.admin.create}</SubmitButton>
        <p className="pb-2 text-sm text-muted">
          {t.admin.addedBy}: {addedBy || "—"}
        </p>
      </div>
    </form>
  );
}

export function MeetingTaskForm({
  meetingId,
  docs,
  contacts,
  addedBy,
}: {
  meetingId: string;
  docs: DocOption[];
  contacts: { id: string; name: string }[];
  addedBy: string;
}) {
  return (
    <form action={saveTask} className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2">
      <input type="hidden" name="meetingId" value={meetingId} className="hidden" />
      <input type="hidden" name="returnTo" value={`/admin/meetings/${meetingId}`} className="hidden" />
      <Field label={t.admin.title}>
        <input name="title" required className={inputClass} />
      </Field>
      <Field label={t.admin.details}>
        <textarea name="details" rows={2} className={inputClass} />
      </Field>
      <TaskStatusFields />
      <Field label={t.admin.assignee}>
        <AssigneeSelect contacts={contacts} />
      </Field>
      <Field label={t.admin.priority}>
        <PrioritySelect />
      </Field>
      <Field label={t.admin.due}>
        <DayField name="dueOn" />
      </Field>
      <Field label={t.admin.document}>
        <DocSelect docs={docs} />
      </Field>
      <Field label={t.admin.writeOrUpdate}>
        <DocumentActionSelect />
      </Field>
      <div className="flex flex-wrap items-end justify-between gap-3 md:col-span-2">
        <SubmitButton>{t.admin.create}</SubmitButton>
        <p className="pb-2 text-sm text-muted">
          {t.admin.addedBy}: {addedBy || "—"}
        </p>
      </div>
    </form>
  );
}

export function AgentForm({
  row,
}: {
  row?: { id: string; slug: string; name: string; purpose: string; systemPrompt: string; active: boolean };
}) {
  return (
    <form action={saveAgent} className="grid gap-4">
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <Field label={t.admin.agentSlug}>
        <input name="slug" required={!row} readOnly={Boolean(row)} defaultValue={row?.slug ?? ""} className={inputClass} dir="ltr" />
      </Field>
      <Field label={t.admin.agentName}>
        <input name="name" required defaultValue={row?.name ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.agentPurpose}>
        <textarea name="purpose" defaultValue={row?.purpose ?? ""} className={inputClass} />
      </Field>
      <Field label={t.admin.agentPrompt}>
        <textarea name="systemPrompt" required defaultValue={row?.systemPrompt ?? ""} className={`${inputClass} min-h-40`} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={row?.active ?? true} />
        {t.admin.agentActive}
      </label>
      <SubmitButton>{row ? t.admin.save : t.admin.create}</SubmitButton>
    </form>
  );
}
