import Link from "next/link";
import { MentariaMark } from "@/components/mentaria-mark";
import { t } from "@/lib/i18n";

export function BrandLockup({ size = "md" }: { size?: "sm" | "md" }) {
  const compact = size === "sm";
  return (
    <Link href="/" className={`flex min-w-0 items-center ${compact ? "gap-2" : "gap-3"}`} dir="ltr">
      <MentariaMark className={compact ? "size-9 shrink-0" : "size-12 shrink-0 md:size-14"} />
      <span className={`${compact ? "h-8" : "h-10"} w-px shrink-0 bg-teal/35`} aria-hidden="true" />
      <span dir="rtl" className="flex min-w-0 flex-col items-start">
        <span
          className={`font-semibold leading-none tracking-tight text-teal-deep ${compact ? "text-base" : "text-2xl md:text-[1.7rem]"}`}
        >
          {t.public.brand}
        </span>
        <span
          dir="ltr"
          className={`font-medium text-teal ${compact ? "mt-0.5 text-[0.6rem] tracking-[0.22em]" : "mt-1 text-[0.68rem] tracking-[0.28em]"}`}
        >
          {t.public.wordmark}
        </span>
      </span>
    </Link>
  );
}
