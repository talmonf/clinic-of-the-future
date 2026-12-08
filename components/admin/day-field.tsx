"use client";

import { useId, useState } from "react";
import { inputClass } from "@/components/admin/ui";
import { normalizeMeetingDate } from "@/lib/format";
import { t } from "@/lib/i18n";

function toDisplay(value?: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}/.test(value)) return "";
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

function applyDate(value: string) {
  if (!/^\d{8}$/.test(value.trim())) return value;
  return normalizeMeetingDate(value) ?? value;
}

export function DayField({ name, defaultValue }: { name: string; defaultValue?: string | null }) {
  const pickerId = useId();
  const [value, setValue] = useState(() => toDisplay(defaultValue));
  const [pickerValue, setPickerValue] = useState(() =>
    defaultValue && /^\d{4}-\d{2}-\d{2}/.test(defaultValue) ? defaultValue.slice(0, 10) : "",
  );

  function commit(next: string) {
    const formatted = applyDate(next);
    setValue(formatted);
    const canonical = normalizeMeetingDate(formatted);
    if (!canonical) {
      if (!formatted.trim()) setPickerValue("");
      return;
    }
    const [day, month, year] = canonical.split("/");
    setPickerValue(`${year}-${month}-${day}`);
    setValue(canonical);
  }

  return (
    <div className="flex items-stretch gap-2">
      <input
        name={name}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => {
          const formatted = normalizeMeetingDate(value);
          if (formatted) commit(formatted);
        }}
        placeholder="dd/mm/yyyy"
        dir="ltr"
        autoComplete="off"
        inputMode="numeric"
        className={inputClass}
      />
      <div className="relative inline-flex shrink-0">
        <span
          aria-hidden
          className="inline-flex items-center justify-center rounded-md border border-line bg-card px-2 text-ink"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-5 w-5">
            <rect x="3.5" y="4.5" width="17" height="16" rx="2" />
            <path d="M3.5 9.5h17" />
            <path d="M8 3v3.5M16 3v3.5" />
          </svg>
        </span>
        <input
          id={pickerId}
          type="date"
          aria-label={t.admin.calendar}
          value={pickerValue}
          onClick={(event) => {
            try {
              event.currentTarget.showPicker();
            } catch {
              // The click still opens the picker where showPicker is not allowed.
            }
          }}
          onChange={(event) => {
            const next = event.target.value;
            setPickerValue(next);
            if (!next) {
              setValue("");
              return;
            }
            const [year, month, day] = next.split("-");
            if (year && month && day) setValue(`${day}/${month}/${year}`);
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}
