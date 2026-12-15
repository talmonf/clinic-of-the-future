"use client";

import { rescheduleMeeting } from "@/lib/actions/meetings";
import { MeetingWhenFields } from "@/components/admin/meeting-fields";
import { quietClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";
import { SubmitButton } from "@/components/submit-button";

export function RescheduleMeeting({ id, date, time }: { id: string; date: string; time: string }) {
  return (
    <details>
      <summary className={`${quietClass} cursor-pointer list-none marker:content-none [&::-webkit-details-marker]:hidden`}>
        {t.admin.reschedule}
      </summary>
      <form action={rescheduleMeeting} className="mt-3 grid gap-3">
        <input type="hidden" name="id" value={id} />
        <MeetingWhenFields date={date} time={time} />
        <SubmitButton>{t.admin.save}</SubmitButton>
      </form>
    </details>
  );
}
