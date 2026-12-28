import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PageHero from "@/components/public/PageHero";
import TemplateIllustration from "@/components/brand/TemplateIllustration";
import BrandTypePicker from "@/components/brand/BrandTypePicker";
import { BRAND_TYPES, toBrandType } from "@/data/brandModel";
import { composePlan, planLabel } from "@/lib/brandModel";
import { TEMPLATES } from "@/data/templates";
import { usePageMeta } from "@/hooks/usePageMeta";

const TemplatesPage = () => {
  const [params, setParams] = useSearchParams();
  const type = toBrandType(params.get("type"));
  const kind = BRAND_TYPES.find((t) => t.id === type);
  usePageMeta({
    title: "Modèles de brand book · BrandID",
    description: "Quatre modèles de brand book, adaptés à huit types de marque : SaaS, studio, commerce, distribution, industrie, institution, culture.",
    robots: "index, follow",
  });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <PageHero title="Choisissez votre point de départ" lead="Quatre modèles, du plus simple au plus complet, adaptés à votre type de marque. Vous cochez les chapitres et les sections avant de commencer." />
        <section className="titan-container">
          <h2 className="mb-3 text-body font-semibold text-ink">Quel type de marque ?</h2>
          <BrandTypePicker value={type} onChange={(id) => setParams(id === type ? {} : { type: id }, { replace: true })} />
          <p className="mb-8 mt-3 text-small text-ink-soft" aria-live="polite">{kind ? `Les quatre modèles sont adaptés : ${kind.name}.` : "Sans choix, vous voyez les modèles de base."}</p>
          <div className="cells md:grid-cols-2">
          {TEMPLATES.map((t, i) => {
            const plan = composePlan(t.id, type);
            const added = Object.keys(plan).filter((c) => !t.chapters.includes(c));
            return (
            <article key={t.id} className="flex flex-col">
              <TemplateIllustration id={t.id} eager={i < 2} sizes="(min-width: 1280px) 592px, (min-width: 768px) 46vw, 92vw" />
              <div className="flex flex-1 flex-col p-6 md:p-8">
              <p className="meta">Modèle · {planLabel(plan)}</p>
              <h2 className="mt-1 text-heading text-ink">{t.name}</h2>
              <p className="mt-1 text-body text-ink-soft">{t.description}</p>
              <p className="mt-4 text-small text-ink-soft">{Object.keys(plan).filter((c) => !added.includes(c)).join(", ")}.</p>
              {added.length > 0 && <p className="mt-2 text-small font-medium text-ink">Ajoutés pour ce type : {added.join(", ")}.</p>}
              <div className="mt-auto pt-6">
                <Link to={`/brand/new?template=${t.id}${type ? `&type=${type}` : ""}`} className="action-link" aria-label={`Utiliser le modèle ${t.name}`}>
                  Utiliser ce modèle <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              </div>
            </article>
            );
          })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default TemplatesPage;
