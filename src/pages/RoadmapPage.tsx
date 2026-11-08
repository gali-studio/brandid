import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const RoadmapPage = () => {
  usePageMeta({ title: "Roadmap — BrandId", description: "Ce que nous construisons sur BrandId.", robots: "index, follow" });

  const items = [
    {
      title: "Revue client",
      desc: "Votre client commente et valide chaque section depuis un simple lien, sans créer de compte.",
    },
    {
      title: "Publication sécurisée",
      desc: "Un lien par brand book, mot de passe optionnel, accès vérifié côté serveur et révocable à tout moment.",
    },
    {
      title: "Licence par marque en FCFA",
      desc: "Création gratuite, licence annuelle payée à la publication, en mobile money ou par carte.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card">
          <span className="titan-eyebrow">Bêta privée</span>
          <h1 className="titan-h1 mt-3 mb-3">Ce que nous construisons</h1>
          <p className="titan-lead max-w-xl">BrandId est en bêta privée. Voici les trois chantiers en cours avant l'ouverture.</p>
        </div>
      </section>

      <section className="titan-container mt-6">
        <div className="titan-card">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {items.map((item) => (
              <div key={item.title} className="titan-card-inner !p-5">
                <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-[rgba(255,102,0,0.1)] text-[#FF6600] mb-3">
                  En cours
                </span>
                <h3 className="text-sm font-semibold text-[#1A1A18] mb-2">{item.title}</h3>
                <p className="text-xs text-[#6B6967] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feedback CTA */}
      <section className="titan-container mt-6 mb-16">
        <div className="titan-card flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h3 className="text-base font-bold text-[#1A1A18] mb-1">Une idée ? Influencez la roadmap</h3>
            <p className="titan-lead">Votre feedback façonne le produit.</p>
          </div>
          <a href="mailto:product@brandid.online" className="titan-cta-orange whitespace-nowrap">
            Soumettre une idée →
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RoadmapPage;
