"use client";

import { signIn } from "next-auth/react";
import { buttonClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";

export function SignInButton({ disabled }: { disabled: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => signIn("google", { callbackUrl: "/admin" })}
      className={`${buttonClass} disabled:cursor-not-allowed`}
    >
      {t.login.google}
    </button>
  );
}
