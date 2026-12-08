import { eq } from "drizzle-orm";
import { AgentForm } from "@/components/admin/forms";
import { BackLink, Flash, PageIntro } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { aiAgents } from "@/lib/db/schema";
import { t } from "@/lib/i18n";
import { feedback, type SearchParams } from "@/lib/page";
import { requireUser } from "@/lib/session";

export default async function AgentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  await requireUser();
  const { id } = await params;
  const flash = await feedback(searchParams);
  const [row] = await getDb().select().from(aiAgents).where(eq(aiAgents.id, id)).limit(1);
  if (!row) {
    return (
      <div>
        <BackLink href="/admin/agents" />
        <p className="mt-4">{t.errors.not_found}</p>
      </div>
    );
  }
  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/agents" />
      <PageIntro title={row.name}>
        <p>
          {row.slug} · {row.active ? t.admin.agentActive : t.admin.agentInactive}
        </p>
      </PageIntro>
      <Flash {...flash} />
      <AgentForm row={row} />
    </div>
  );
}
