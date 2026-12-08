import { RiskForm } from "@/components/admin/forms";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { t } from "@/lib/i18n";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function NewRiskPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const flash = await feedback(searchParams);
  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/risks" />
      <PageIntro title={t.admin.create} />
      <Flash {...flash} />
      <RiskForm />
    </div>
  );
}
