import { usePageMeta } from "@/hooks/usePageMeta";
import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useT } from "@/lib/i18n/LanguageContext";

const NotFound = () => {
  usePageMeta({ title: "Page introuvable", robots: "noindex, nofollow" });
  const location = useLocation();
  const t = useT("ui");

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="mb-4 text-6xl font-bold text-foreground">404</h1>
        <p className="mb-6 text-lg text-muted-foreground">{t("error_not_found")}</p>
        <Link to="/" className="rounded-full bg-brand px-6 py-3 text-base font-bold text-on-brand hover:bg-brand-hover transition-colors">
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
