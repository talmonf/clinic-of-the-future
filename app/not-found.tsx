import { BrandLockup } from "@/components/brand-lockup";

export default function NotFound() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center px-6 py-5">
        <BrandLockup size="sm" />
      </header>
      <div className="mx-auto max-w-xl px-6 pt-16">
        <p className="text-sm font-medium tracking-wide text-teal">404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-teal-deep">העמוד לא נמצא</h1>
      </div>
    </main>
  );
}
