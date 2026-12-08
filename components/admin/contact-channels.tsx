"use client";

import { useState } from "react";
import { inputClass, quietClass } from "@/components/admin/ui";
import type { ContactChannelKind } from "@/lib/contact-details";
import { t } from "@/lib/i18n";

type Row = { key: string; label: string; value: string };

function labelText(label: string) {
  if (label in t.channelLabels) return t.channelLabels[label as keyof typeof t.channelLabels];
  return label;
}

export function ChannelGroup({
  title,
  kind,
  rows,
  addLabel,
  labelCaption,
  valueCaption,
  presets,
  defaultLabel = "",
  valueDir,
  valueType = "text",
  multiline = false,
}: {
  title?: string;
  kind: ContactChannelKind;
  rows: { label: string; value: string }[];
  addLabel: string;
  labelCaption: string;
  valueCaption: string;
  presets?: readonly string[];
  defaultLabel?: string;
  valueDir?: "ltr" | "auto";
  valueType?: "text" | "email" | "tel";
  multiline?: boolean;
}) {
  const [seq, setSeq] = useState(rows.length);
  const [items, setItems] = useState<Row[]>(() =>
    rows.map((row, index) => ({ key: `row-${index}`, label: row.label, value: row.value })),
  );

  function update(key: string, patch: Partial<Row>) {
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  return (
    <div className="grid gap-3">
      {title ? <h3 className="text-sm font-medium text-ink">{title}</h3> : null}
      {items.map((item) => {
        const custom = Boolean(presets && !presets.includes(item.label));
        return (
          <div key={item.key} className="grid items-end gap-2 sm:grid-cols-[11rem_1fr_auto]">
            <label className="block text-sm text-muted">
              {labelCaption}
              {presets ? (
                <select
                  value={presets.includes(item.label) ? item.label : "custom"}
                  onChange={(event) => {
                    const next = event.target.value;
                    update(item.key, { label: next === "custom" ? "" : next });
                  }}
                  className={inputClass}
                >
                  {presets.map((preset) => (
                    <option key={preset} value={preset}>
                      {labelText(preset)}
                    </option>
                  ))}
                  <option value="custom">{t.admin.channelCustom}</option>
                </select>
              ) : null}
              {presets && !custom ? <input type="hidden" name="channelLabel" value={item.label} /> : null}
              {!presets || custom ? (
                <input
                  name="channelLabel"
                  value={item.label}
                  autoComplete="off"
                  onChange={(event) => update(item.key, { label: event.target.value })}
                  className={inputClass}
                />
              ) : null}
            </label>
            <label className="block text-sm text-muted">
              {valueCaption}
              <input type="hidden" name="channelKind" value={kind} />
              {multiline ? (
                <textarea
                  name="channelValue"
                  value={item.value}
                  rows={3}
                  dir={valueDir}
                  autoComplete="off"
                  onChange={(event) => update(item.key, { value: event.target.value })}
                  className={inputClass}
                />
              ) : (
                <input
                  name="channelValue"
                  type={valueType}
                  value={item.value}
                  dir={valueDir}
                  autoComplete="off"
                  onChange={(event) => update(item.key, { value: event.target.value })}
                  className={inputClass}
                />
              )}
            </label>
            <button
              type="button"
              className={quietClass}
              aria-label={t.admin.remove}
              onClick={() => setItems((current) => current.filter((row) => row.key !== item.key))}
            >
              {t.admin.remove}
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className={`${quietClass} justify-self-start`}
        onClick={() => {
          const key = `row-${seq}`;
          setSeq((current) => current + 1);
          setItems((current) => [...current, { key, label: defaultLabel, value: "" }]);
        }}
      >
        {addLabel}
      </button>
    </div>
  );
}
