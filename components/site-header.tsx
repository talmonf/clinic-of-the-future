import Link from "next/link";
import { BrandLockup } from "@/components/brand-lockup";
import { t } from "@/lib/i18n";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <BrandLockup size="sm" />
        <Link
          href="/login"
          className="shrink-0 rounded-md border border-teal/25 bg-card/80 px-3 py-1.5 text-sm text-teal-deep hover:border-teal hover:bg-teal hover:text-cream"
        >
          {t.nav.login}
        </Link>
      </div>
    </header>
  );
}
