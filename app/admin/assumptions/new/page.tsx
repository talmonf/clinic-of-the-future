import { asc } from "drizzle-orm";
import { AssumptionForm } from "@/components/admin/forms";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { one } from "@/lib/format";
import { t } from "@/lib/i18n";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function NewAssumptionPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const flash = await feedback(searchParams);
  const docs = await getDb()
    .select({ id: documents.id, number: documents.number, title: documents.title })
    .from(documents)
    .orderBy(asc(documents.number));
  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/assumptions" />
      <PageIntro title={t.admin.create} />
      <Flash {...flash} />
      <AssumptionForm docs={docs} presetDocumentId={one(params.document)} />
    </div>
  );
}
