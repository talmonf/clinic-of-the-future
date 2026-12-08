"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { FilterDate } from "@/components/admin/filter-date";
import { buttonClass, quietClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";

export function ListFilterPanel({
  action,
  filtering,
  clearHref,
  preserve,
  children,
}: {
  action: string;
  filtering: boolean;
  clearHref: string;
  preserve?: ReactNode;
  children: (attempted: boolean) => ReactNode;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [attempted, setAttempted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const bad = event.currentTarget.querySelector("[data-date-invalid='1']");
    if (!bad) return;
    event.preventDefault();
    setAttempted(true);
    if (bad instanceof HTMLElement) bad.focus();
  }

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={`${quietClass} gap-2`}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
        >
          {t.admin.filter}
          {filtering ? <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-olive" /> : null}
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path d="M5 7.5 10 12.5 15 7.5" />
          </svg>
        </button>
        {filtering && !open ? (
          <Link href={clearHref} className="text-sm text-olive underline">
            {t.admin.clearFilters}
          </Link>
        ) : null}
      </div>
      <form
        id={panelId}
        method="get"
        action={action}
        onSubmit={onSubmit}
        className={open ? "mt-3 flex flex-wrap items-end gap-x-6 gap-y-3 rounded-lg border border-line bg-card p-3" : "hidden"}
      >
        {preserve}
        {children(attempted)}
        <div className="flex w-full items-center gap-3">
          <button type="submit" className={buttonClass}>
            {t.admin.filter}
          </button>
          {filtering ? (
            <Link href={clearHref} className="text-sm text-olive underline">
              {t.admin.clearFilters}
            </Link>
          ) : null}
        </div>
      </form>
    </div>
  );
}

export function DateRangeFilter({
  label,
  fromName,
  toName,
  from,
  to,
  attempted,
}: {
  label: string;
  fromName: string;
  toName: string;
  from: string;
  to: string;
  attempted: boolean;
}) {
  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <div className="mt-1 flex gap-2">
        <FilterDate name={fromName} label={t.admin.rangeFrom} defaultIso={from} attempted={attempted} />
        <FilterDate name={toName} label={t.admin.rangeTo} defaultIso={to} attempted={attempted} />
      </div>
    </div>
  );
}
