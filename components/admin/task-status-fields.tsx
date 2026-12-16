"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";
import { taskStatuses } from "@/lib/options";

export function TaskStatusFields({
  status,
  percentComplete,
}: {
  status?: string | null;
  percentComplete?: number | null;
}) {
  const [current, setCurrent] = useState(status || "open");
  const [percent, setPercent] = useState(percentComplete == null ? "" : String(percentComplete));
  return (
    <div className="contents">
      <Field label={t.admin.status}>
        <select name="status" value={current} onChange={(event) => setCurrent(event.target.value)} className={inputClass}>
          {taskStatuses.map((item) => (
            <option key={item} value={item}>
              {t.taskStatus[item]}
            </option>
          ))}
        </select>
      </Field>
      {current === "in_progress" ? (
        <Field label={t.admin.percentComplete}>
          <input
            name="percentComplete"
            type="number"
            min={0}
            max={100}
            step={1}
            inputMode="numeric"
            value={percent}
            onChange={(event) => setPercent(event.target.value)}
            className={inputClass}
            dir="ltr"
          />
        </Field>
      ) : null}
    </div>
  );
}
