import { toJerusalemInput } from "@/lib/format";

export const meetingPrepTaskDetails = "להתכונן לפגישה, ואחרי שהיא מתקיימת לכתוב את הסיכום.";

export function meetingPrepTaskTitle(meetingTitle: string) {
  return `הכנה וסיכום: ${meetingTitle}`;
}

/** Calendar day in Asia/Jerusalem, or null when the meeting has no date. */
export function meetingPrepDueOn(startsAt: Date | null) {
  const value = toJerusalemInput(startsAt);
  return value ? value.slice(0, 10) : null;
}
