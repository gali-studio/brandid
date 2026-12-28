import { Link } from "react-router-dom";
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
        <section className="titan-container grid gap-4 md:grid-cols-2">
          {TEMPLATES.map((t, i) => (
            <article key={t.id} className="flex flex-col overflow-hidden rounded-card bg-white">
              <TemplateIllustration id={t.id} eager={i < 2} sizes="(min-width: 1280px) 592px, (min-width: 768px) 46vw, 92vw" />
              <div className="flex flex-1 flex-col p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-object font-bold text-ink">{t.name}</h2>
                <p className="shrink-0 text-small text-ink-soft">{t.chapters.length} chapitres</p>
              </div>
              <p className="mt-1 text-body text-ink-soft">{t.description}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {t.chapters.map((c) => (
                  <li key={c} className="rounded-full bg-inset px-3 py-1 text-small text-ink-soft">{c}</li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <Link to={`/brand/new?template=${t.id}`} className="titan-cta-ghost" aria-label={`Utiliser le modèle ${t.name}`}>
                  Utiliser ce modèle
                </Link>
              </div>
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default TemplatesPage;
