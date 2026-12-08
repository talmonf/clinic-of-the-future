import { asc } from "drizzle-orm";
import { AppointmentForm } from "@/components/admin/forms";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { contacts } from "@/lib/db/schema";
import { t } from "@/lib/i18n";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function NewAppointmentPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const flash = await feedback(searchParams);
  const people = await getDb().select({ id: contacts.id, name: contacts.name }).from(contacts).orderBy(asc(contacts.name));
  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/appointments" />
      <PageIntro title={t.admin.create} />
      <Flash {...flash} />
      <AppointmentForm contacts={people} />
    </div>
  );
}
