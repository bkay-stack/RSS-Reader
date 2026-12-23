import type { ReactNode } from "react";
import Footer from "@/components/shared/footer/page";
import Nav from "@/components/shared/nav/page";
import { legalDetails } from "./details";

type LegalPageProps = { title: string; intro: string; children: ReactNode };

// The shared layout of the Terms and Privacy pages.
export default function LegalPage({ title, intro, children }: LegalPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Nav />
      <main className="stagger-in mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-10 text-text-secondary leading-relaxed">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
          <p className="text-sm">Last updated: {legalDetails.updated}</p>
          <p>{intro}</p>
        </header>
        {children}
      </main>
      <Footer />
    </div>
  );
}

type LegalSectionProps = { title: string; children: ReactNode };

export function LegalSection({ title, children }: LegalSectionProps) {
  return (
    <section className="flex flex-col gap-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
      <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
      {children}
    </section>
  );
}
