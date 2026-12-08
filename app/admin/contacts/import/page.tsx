import Link from "next/link";
import { inArray } from "drizzle-orm";
import { GoogleContactsConnect } from "@/components/admin/google-contacts-connect";
import { BackLink, Flash, PageIntro, buttonClass, inputClass } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contacts } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { listGoogleContacts } from "@/lib/google-contacts";
import { t } from "@/lib/i18n";
import type { SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function ImportContactsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const q = (one(params.q) ?? "").trim();
  const result = await listGoogleContacts(user.email, q);
  const people = result.status === "ok" ? result.data : [];
  const names = people.map((person) => person.resourceName);
  const existing = names.length
    ? await getDb()
        .select({ id: contacts.id, googleResourceName: contacts.googleResourceName })
        .from(contacts)
        .where(inArray(contacts.googleResourceName, names))
    : [];
  const byResource = new Map(
    existing.flatMap((row) => (row.googleResourceName ? [[row.googleResourceName, row.id] as const] : [])),
  );

  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/contacts" />
      <PageIntro title={t.admin.googleImportTitle}>
        <p>{result.status === "ok" ? t.admin.googleImportLead : t.admin.googleImportConnectLead}</p>
      </PageIntro>
      {result.status === "error" ? <Flash error="google" /> : null}
      {result.status === "ok" ? null : <GoogleContactsConnect email={user.email} />}
      {result.status === "ok" ? (
        <>
          <form action="/admin/contacts/import" className="mb-6 flex flex-wrap items-end gap-3">
            <label className="block min-w-64 flex-1 text-sm text-muted">
              {t.admin.googleImportQuery}
              <input name="q" defaultValue={q} className={inputClass} />
            </label>
            <button className={buttonClass}>{t.admin.googleImportSearch}</button>
          </form>
          {people.length === 0 ? <p className="text-sm text-muted">{t.admin.googleImportEmpty}</p> : null}
          {people.length > 0 ? (
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-card">
              {people.map((person) => {
                const id = byResource.get(person.resourceName);
                const href = id
                  ? `/admin/contacts/${id}?google=${encodeURIComponent(person.resourceName)}`
                  : `/admin/contacts/new?google=${encodeURIComponent(person.resourceName)}`;
                const meta = [person.email, person.organization].filter(Boolean).join(" · ");
                return (
                  <li key={person.resourceName}>
                    <Link href={href} className="block px-4 py-3 hover:bg-paper">
                      <span className="block text-ink">{person.name}</span>
                      {meta ? (
                        <span dir="ltr" className="mt-1 block text-sm text-muted">
                          {meta}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
