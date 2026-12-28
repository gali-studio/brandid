import { type ReactNode } from "react";
import Logo from "@/components/brand/Logo";

/** Écran d'état pour un lecteur ou un réviseur : lien introuvable, expiré, protégé. */
const PublicMessage = ({ title, children }: { title: string; children?: ReactNode }) => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-page p-4">
    <div className="w-full max-w-[420px] rounded-card bg-white border border-line p-6 text-center sm:p-10">
      <h1 className="text-heading font-bold text-ink">{title}</h1>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </div>
    <Logo size="sm" />
  </main>
);

export default PublicMessage;
