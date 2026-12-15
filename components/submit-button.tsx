"use client";

import { useFormStatus } from "react-dom";
import { t } from "@/lib/i18n";
import { buttonClass } from "@/components/admin/ui";

export function SubmitButton({
  children,
  name,
  value,
}: {
  children: React.ReactNode;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} className={buttonClass} disabled={pending}>
      {pending ? t.admin.saving : children}
    </button>
  );
}
