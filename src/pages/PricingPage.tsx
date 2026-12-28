import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import PublicNavbar from "@/components/shared/PublicNavbar";
import PageHero from "@/components/public/PageHero";
import Footer from "@/components/shared/Footer";

const BETA_MAILTO = "mailto:contact@brandid.online?subject=Acc%C3%A8s%20b%C3%AAta%20BrandId";

const PricingPage = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: "Tarifs · BrandID",
    description:
      "Création gratuite, licence de publication annuelle par marque en F CFA. Tarifs communiqués au lancement.",
    robots: "index, follow",
  });

  const steps = [
    {
      title: "Création",
      price: "Gratuit",
      desc: "Pour construire et faire valider vos brand books.",
      items: [
        "Brouillons illimités",
        "Modèles de brand book",
        "Bibliothèque de fichiers",
        "Revue et validation par votre client",
      ],
    },
    {
      title: "Licence de publication",
      price: "Par marque",
      desc: "Annuelle, en F CFA, tout compris.",
      items: [
        "Brand book publié en un lien",
        "Mot de passe optionnel",
        "Mises à jour illimitées pendant un an",
        "Vous payez seulement quand la marque est publiée",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-page">
      <PublicNavbar />

      <PageHero
        title={<>Créez gratuitement.<br />Payez à la publication.</>}
        lead="Une licence annuelle par marque publiée, en F CFA, tout compris. Les prix seront communiqués au lancement ; pendant la bêta, la publication se fait sur invitation."
      />

      {/* Modèle */}
      <section className="titan-container">
        <div className="cells md:grid-cols-2">
          {steps.map((s, i) => (
            <div key={s.title} className="flex flex-col p-6 md:p-10">
              <h2 className="mb-1 text-base font-semibold text-ink-soft">{s.title}</h2>
              <div className="text-object font-semibold tracking-[-0.02em] text-ink">{s.price}</div>
              <p className="text-sm mt-2 mb-8 text-ink-soft">{s.desc}</p>
              <div className="flex flex-col gap-3 mb-8">
                {s.items.map((f) => (
                  <div key={f} className="flex items-center gap-3 text-sm text-ink">
                    <Check className="h-4 w-4 shrink-0 text-success" aria-hidden />
                    {f}
                  </div>
                ))}
              </div>
              {i === 0 ? (
                <button onClick={() => navigate("/register")} className="titan-cta-ghost mt-auto w-full">
                  Commencer gratuitement
                </button>
              ) : (
                <a href={BETA_MAILTO} className="titan-cta-orange mt-auto w-full text-center">
                  Demander l'accès bêta
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Agences */}
      <section className="titan-container mt-4">
        <div className="titan-card flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-base font-bold text-ink mb-1">Vous gérez plusieurs marques ?</h2>
            <p className="titan-lead">Des packs pour studios et agences seront proposés au lancement. Écrivez-nous pour en parler.</p>
          </div>
          <a href="mailto:contact@brandid.online" className="titan-cta-ghost whitespace-nowrap">
            Nous écrire
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PricingPage;
