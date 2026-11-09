import { useNavigate } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";

const BETA_MAILTO = "mailto:contact@brandid.online?subject=Acc%C3%A8s%20b%C3%AAta%20BrandId";

const PricingPage = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: "Tarifs — BrandId",
    description:
      "Création gratuite, licence de publication annuelle par marque en FCFA. Tarifs communiqués au lancement.",
    robots: "index, follow",
  });

  const steps = [
    {
      title: "Création",
      price: "Gratuit",
      desc: "Pour construire et faire valider vos brand books.",
      items: [
        "Brouillons illimités",
        "Templates de brand book",
        "Bibliothèque d'assets",
        "Revue et validation par votre client",
      ],
    },
    {
      title: "Licence de publication",
      price: "Par marque",
      desc: "Annuelle, en FCFA, tout compris. Tarifs communiqués au lancement.",
      items: [
        "Brand book publié en un lien",
        "Mot de passe optionnel",
        "Mises à jour illimitées pendant un an",
        "Vous payez seulement quand la marque est publiée",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* Hero */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card text-center">
          <span className="titan-eyebrow">Tarifs</span>
          <h1 className="titan-h1 mt-3 mb-4">
            Créez gratuitement.<br />Payez à la publication.
          </h1>
          <p className="titan-lead max-w-xl mx-auto">
            BrandId est en bêta privée. Une licence annuelle par marque publiée, facturée en FCFA. Les tarifs sont communiqués au lancement.
          </p>
        </div>
      </section>

      {/* Modèle */}
      <section className="titan-container mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((s, i) => (
            <div key={s.title} className={i === 1 ? "titan-card-dark flex flex-col" : "titan-card flex flex-col"}>
              <h3 className={`font-bold text-xl mb-2 ${i === 1 ? "" : "text-[#1A1A18]"}`}>{s.title}</h3>
              <div className={`text-4xl font-black tracking-[-0.02em] ${i === 1 ? "" : "text-[#1A1A18]"}`}>{s.price}</div>
              <p className={`text-sm mt-2 mb-8 ${i === 1 ? "text-white/55" : "text-[#6B6967]"}`}>{s.desc}</p>
              <div className="flex flex-col gap-3 mb-8">
                {s.items.map((f) => (
                  <div key={f} className={`flex items-center gap-3 text-sm ${i === 1 ? "text-white" : "text-[#1A1A18]"}`}>
                    <span className={i === 1 ? "text-[#FFA94D]" : "text-[#FF6600]"}>✓</span>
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
      <section className="titan-container mt-6 mb-16">
        <div className="titan-card flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-base font-bold text-[#1A1A18] mb-1">Vous gérez plusieurs marques ?</h2>
            <p className="titan-lead">Des packs pour studios et agences seront proposés au lancement. Écrivez-nous pour en parler.</p>
          </div>
          <a href="mailto:contact@brandid.online" className="titan-cta-orange whitespace-nowrap">
            Contacter l'équipe →
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PricingPage;
