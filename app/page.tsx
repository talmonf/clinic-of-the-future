import Link from "next/link";
import { InterestForm } from "@/components/interest-form";
import { MentariaEdge, MentariaMark, MentariaSwoosh, MentariaWaves, ServiceIcon } from "@/components/mentaria-mark";
import { founders } from "@/lib/founders";
import { t } from "@/lib/i18n";

export default function HomePage() {
  return (
    <div className="mentaria relative min-h-screen overflow-x-hidden">
      <header className="relative z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="flex min-w-0 items-center gap-3" dir="ltr">
            <MentariaMark className="size-12 shrink-0 md:size-14" />
            <span className="h-10 w-px shrink-0 bg-teal/35" aria-hidden="true" />
            <span dir="rtl" className="flex min-w-0 flex-col items-start">
              <span className="text-2xl font-semibold leading-none tracking-tight text-teal-deep md:text-[1.7rem]">
                {t.public.brand}
              </span>
              <span dir="ltr" className="mt-1 text-[0.68rem] font-medium tracking-[0.28em] text-teal">
                {t.public.wordmark}
              </span>
            </span>
          </Link>
          <Link
            href="/login"
            className="shrink-0 rounded-md border border-teal/25 bg-card/80 px-3 py-1.5 text-sm text-teal-deep hover:border-teal hover:bg-teal hover:text-cream"
          >
            {t.nav.login}
          </Link>
        </div>
      </header>
      <main>
        <section className="relative overflow-hidden">
          <MentariaWaves className="pointer-events-none absolute bottom-0 left-0 hidden h-[92%] w-[min(34%,26rem)] lg:block" />
          <div className="relative z-10 mx-auto max-w-6xl px-6 pt-8 pb-6 lg:pt-16 lg:pb-24">
            <div className="max-w-xl">
              <MentariaMark className="size-24 md:size-28" />
              <h1 className="mt-6 text-5xl font-semibold tracking-tight text-teal-deep md:text-7xl">{t.public.brand}</h1>
              <p dir="ltr" className="mt-2 text-right text-sm font-medium tracking-[0.35em] text-teal">
                {t.public.wordmark}
              </p>
              <p className="mt-8 text-xl leading-8 font-medium text-teal-deep md:text-2xl">{t.public.descriptor}</p>
              <p dir="ltr" className="mt-1 text-right text-sm tracking-wide text-teal">
                {t.public.descriptorEn}
              </p>
              <p className="mt-8 text-lg text-teal-deep">{t.public.tagline}</p>
              <MentariaSwoosh className="mt-2 h-3 w-36" />
              <p dir="ltr" className="mt-5 text-right text-xs font-medium tracking-[0.28em] text-teal">
                {t.public.brandLine}
              </p>
            </div>
          </div>
          <MentariaWaves className="pointer-events-none h-36 w-full lg:hidden" />
        </section>
        <section className="relative border-y border-line bg-card/70">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="max-w-3xl text-lg leading-8 md:text-xl">{t.public.positioning}</p>
            <p className="mt-6 text-sm font-medium tracking-wide text-teal">{t.public.values}</p>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="text-2xl font-semibold text-teal-deep">{t.public.servicesTitle}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-5 md:divide-x md:divide-line" dir="ltr">
            {t.public.services.map((service) => (
              <li key={service.id} dir="rtl" className="flex flex-col items-center px-3 text-center">
                <ServiceIcon id={service.id} className="size-8 text-teal" />
                <p className="mt-3 max-w-[11rem] text-sm leading-6 text-teal-deep">{service.label}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="text-2xl font-semibold text-teal-deep">{t.public.foundersTitle}</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {founders.map((founder) => (
                <li key={founder.name} className="border-s-2 border-teal ps-4">
                  <p className="text-xl font-medium">{founder.name}</p>
                  <p className="text-sm text-muted">{founder.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section id="interest" className="relative border-t border-line bg-paper-2/80">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="text-2xl font-semibold text-teal-deep">{t.public.interestTitle}</h2>
              <p className="mt-3 leading-7 text-muted">{t.public.interestLead}</p>
              <p className="mt-4 text-sm leading-6 text-teal-deep">{t.public.notOpen}</p>
            </div>
            <div className="rounded-xl border border-line bg-card p-5">
              <InterestForm />
            </div>
          </div>
          <MentariaEdge className="h-16 w-full md:h-24" />
        </section>
      </main>
    </div>
  );
}
