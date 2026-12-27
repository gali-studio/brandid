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
        <Link to="/" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
