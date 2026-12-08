"use client";

import { signIn } from "next-auth/react";
import { buttonClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";

const contactsScope = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/contacts.readonly",
].join(" ");

export function GoogleContactsConnect({ email }: { email: string }) {
  return (
    <button
      type="button"
      className={buttonClass}
      onClick={() =>
        signIn(
          "google",
          { callbackUrl: "/admin/contacts/import" },
          {
            login_hint: email,
            scope: contactsScope,
            access_type: "offline",
            prompt: "consent",
            include_granted_scopes: "true",
          },
        )
      }
    >
      {t.admin.googleImportConnect}
    </button>
  );
}
