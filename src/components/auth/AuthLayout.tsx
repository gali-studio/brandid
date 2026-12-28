import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import Logo from "@/components/brand/Logo";

/** Cadre des pages de connexion : une carte, une action. */
const AuthLayout = ({ children }: { children: ReactNode }) => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-page px-4 py-8">
    <Logo className="mb-6" />
    <div className="w-full max-w-[420px] rounded-card bg-white border border-line p-6 sm:p-10">{children}</div>
    <Link to="/" className="mt-4 inline-flex min-h-11 items-center text-small text-ink-faint transition-colors hover:text-ink">
      ← Retour à l'accueil
    </Link>
  </main>
);

export default AuthLayout;
