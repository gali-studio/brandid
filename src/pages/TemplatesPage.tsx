import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PageHero from "@/components/public/PageHero";
import TemplateIllustration from "@/components/brand/TemplateIllustration";
import { TEMPLATES } from "@/data/templates";
import { usePageMeta } from "@/hooks/usePageMeta";

const TemplatesPage = () => {
  usePageMeta({
    title: "Modèles de brand book · BrandId",
    description: "Quatre modèles de brand book, de 4 à 12 chapitres, à adapter à chaque marque.",
    robots: "index, follow",
  });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <PageHero title="Choisissez votre point de départ" lead="Quatre modèles, du plus simple au plus complet. Vous modifiez, ajoutez ou retirez des chapitres ensuite." />
        <section className="titan-container">
          <div className="cells md:grid-cols-2">
          {TEMPLATES.map((t, i) => (
            <article key={t.id} className="flex flex-col">
              <TemplateIllustration id={t.id} eager={i < 2} sizes="(min-width: 1280px) 592px, (min-width: 768px) 46vw, 92vw" />
              <div className="flex flex-1 flex-col p-6 md:p-8">
              <p className="meta">Modèle · {t.chapters.length} chapitres</p>
              <h2 className="mt-1 text-heading text-ink">{t.name}</h2>
              <p className="mt-1 text-body text-ink-soft">{t.description}</p>
              <p className="mt-4 text-small text-ink-soft">{t.chapters.join(", ")}.</p>
              <div className="mt-auto pt-6">
                <Link to={`/brand/new?template=${t.id}`} className="action-link" aria-label={`Utiliser le modèle ${t.name}`}>
                  Utiliser ce modèle <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              </div>
            </article>
          ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default TemplatesPage;
