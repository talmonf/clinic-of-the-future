import Link from "next/link";
import { ContactFilters } from "@/components/admin/contact-filters";
import { CreateLink, Flash, ListHeader, quietClass } from "@/components/admin/ui";
import { applyContactList, contactListHref, contactListQuery, type ContactSort } from "@/lib/contacts-list";
import { getDb } from "@/lib/db";
import { contactChannels, contacts } from "@/lib/db/schema";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

const columns: { key: ContactSort; label: string }[] = [
  { key: "name", label: t.public.name },
  { key: "connection", label: t.admin.clinicConnection },
  { key: "organization", label: t.admin.organization },
  { key: "category", label: t.admin.contactCategory },
  { key: "status", label: t.admin.status },
  { key: "created", label: t.admin.createdOn },
  { key: "updated", label: t.admin.updatedOn },
];

function nextDir(column: ContactSort, sort: ContactSort, dir: "asc" | "desc") {
  if (sort !== column) return column === "created" || column === "updated" ? "desc" : "asc";
  return dir === "asc" ? "desc" : "asc";
}

export default async function ContactsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const query = contactListQuery(params);
  const db = getDb();
  const contactRows = await db
    .select({
      id: contacts.id,
      name: contacts.name,
      givenNameHe: contacts.givenNameHe,
      familyNameHe: contacts.familyNameHe,
      givenNameEn: contacts.givenNameEn,
      familyNameEn: contacts.familyNameEn,
      email: contacts.email,
      organization: contacts.organization,
      category: contacts.category,
      contactStatus: contacts.contactStatus,
      source: contacts.source,
      message: contacts.message,
      clinicConnection: contacts.clinicConnection,
      createdAt: contacts.createdAt,
      updatedAt: contacts.updatedAt,
    })
    .from(contacts);
  const channelRows = await db
    .select({
      contactId: contactChannels.contactId,
      kind: contactChannels.kind,
      value: contactChannels.value,
    })
    .from(contactChannels);
  const searchExtra = new Map<string, string[]>();
  for (const channel of channelRows) {
    if (channel.kind !== "phone" && channel.kind !== "url" && channel.kind !== "email") continue;
    const bucket = searchExtra.get(channel.contactId) ?? [];
    bucket.push(channel.value);
    searchExtra.set(channel.contactId, bucket);
  }
  const rows = applyContactList(
    contactRows.map((row) => ({ ...row, searchExtra: (searchExtra.get(row.id) ?? []).join("\n") })),
    query,
  );

  return (
    <div>
      <ListHeader
        title={t.nav.contacts}
        action={
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/admin/contacts/import" className={quietClass}>
              {t.admin.importGoogle}
            </Link>
            <CreateLink href="/admin/contacts/new" />
          </div>
        }
      />
      <Flash {...flash} />
      <ContactFilters query={query} />
      <div className="overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full min-w-[64rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              {columns.map((column) => {
                const active = query.sort === column.key;
                const dir = nextDir(column.key, query.sort, query.dir);
                const mark = active ? (query.dir === "asc" ? " ↑" : " ↓") : "";
                return (
                  <th key={column.key} className="px-4 py-3 text-start font-medium">
                    <Link href={contactListHref(query, { sort: column.key, dir })} className="hover:text-ink">
                      {column.label}
                      {mark}
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const href = `/admin/contacts/${row.id}`;
              return (
                <tr key={row.id} className="group border-t border-line">
                  <td>
                    <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
                      {row.name}
                    </Link>
                  </td>
                  <td>
                    <Link href={href} className="block max-w-xs px-4 py-3 whitespace-normal break-words group-hover:bg-paper">
                      {row.clinicConnection || "—"}
                    </Link>
                  </td>
                  <td>
                    <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
                      {row.organization || "—"}
                    </Link>
                  </td>
                  <td>
                    <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
                      {t.categories[row.category]}
                    </Link>
                  </td>
                  <td>
                    <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
                      {t.contactStatus[row.contactStatus]}
                    </Link>
                  </td>
                  <td>
                    <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
                      {formatWhen(row.createdAt)}
                    </Link>
                  </td>
                  <td>
                    <Link href={href} className="block px-4 py-3 group-hover:bg-paper">
                      {formatWhen(row.updatedAt)}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted">{t.admin.empty}</p> : null}
    </div>
  );
}
