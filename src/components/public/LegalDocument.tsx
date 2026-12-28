import type { ReactNode } from "react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { LEGAL_EMAIL } from "@/lib/contact";

export const LegalMail = () => (
  <a href={`mailto:${LEGAL_EMAIL}`} className="font-medium text-brand-ink hover:underline">{LEGAL_EMAIL}</a>
);

export const LegalSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="mb-4 mt-10 text-lg font-bold tracking-[-0.02em] text-ink">{title}</h2>
    <div className="space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
  </section>
);

/** Cadre commun des pages légales. */
const LegalDocument = ({ title, version, children }: { title: string; version: string; children: ReactNode }) => (
  <div className="min-h-screen bg-page">
    <PublicNavbar />
    <main className="titan-container mb-16 pt-8 md:pt-12">
      <article className="titan-card mx-auto max-w-3xl">
        <h1 className="titan-h1 mb-3">{title}</h1>
        <p className="titan-lead mb-10">Version du {version}</p>
        {children}
      </article>
    </main>
    <Footer />
  </div>
);

export default LegalDocument;
