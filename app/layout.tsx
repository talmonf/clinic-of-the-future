import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import { KeepRtl } from "@/components/keep-rtl";
import { t } from "@/lib/i18n";
import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
});

export const metadata: Metadata = {
  title: t.meta.title,
  description: t.meta.description,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} h-full`}>
      <body className="min-h-full bg-paper font-sans text-ink antialiased">
        <KeepRtl />
        {children}
      </body>
    </html>
  );
}
