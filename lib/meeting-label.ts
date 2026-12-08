import { t } from "@/lib/i18n";

export function meetingKindLabel(kind: string | null | undefined) {
  if (kind && kind in t.meetingKind) return t.meetingKind[kind as keyof typeof t.meetingKind];
  return "";
}

/** Type, title, and טרם נקבע when the meeting has no date. Title alone when type and date were not loaded. */
export function meetingChoiceLabel(meeting: { title: string; kind?: string | null; startsAt?: Date | null }) {
  if (meeting.kind === undefined && meeting.startsAt === undefined) return meeting.title;
  const parts = [meetingKindLabel(meeting.kind), meeting.title].filter(Boolean);
  if (meeting.startsAt === null) parts.push(t.admin.unscheduled);
  return parts.join(" · ");
}
