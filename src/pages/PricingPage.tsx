import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PricingJsonLd } from "@/components/shared/PricingJsonLd";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";

const PricingPage = () => {
  const navigate = useNavigate();
  const [annual, setAnnual] = useState(false);

  usePageMeta({
    title: "Tarifs — BrandId",
    description: "Comparez les plans Gratuit, Pro et Studio de BrandId.",
    robots: "index, follow",
  });

  const proPrice = annual ? "6€" : "10€";
  const studioPrice = annual ? "18€" : "22€";
  const priceSuffix = annual ? "/mois · facturé annuellement" : "/mois";

  const features = [
    { feat: "Brand books", free: "2", pro: "Illimités", studio: "Illimités" },
    { feat: "Membres", free: "2", pro: "5", studio: "Illimités" },
    { feat: "Assets Hub", free: true, pro: true, studio: true },
    { feat: "Page publique partageable", free: true, pro: true, studio: true },
    { feat: "Brand Score automatique", free: true, pro: true, studio: true },
    { feat: "Commentaires & validation", free: true, pro: true, studio: true },
    { feat: "Éditeur de blocs riche", free: true, pro: true, studio: true },
    { feat: "Liens de partage permanents", free: false, pro: true, studio: true },
    { feat: "Analytics visiteurs", free: false, pro: true, studio: true },
    { feat: "Mode présentation", free: false, pro: true, studio: true },
    { feat: "Historique des modifications", free: false, pro: true, studio: true },
    { feat: "Support prioritaire", free: false, pro: false, studio: true },
  ];

  const renderVal = (v: boolean | string) => {
    if (v === true) return <span className="text-[#16a34a] text-lg">✓</span>;
    if (v === false) return <span className="text-[#9E9A97]/40 text-lg">✕</span>;
    return <span className="text-[#1A1A18] font-medium">{v}</span>;
  };

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PricingJsonLd />
      <PublicNavbar />

      {/* Hero */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card text-center">
          <span className="titan-eyebrow">Tarifs flexibles</span>
          <h1 className="titan-h1 mt-3 mb-4">
            Tarifs simples,<br />possibilités illimitées.
          </h1>
          <p className="titan-lead max-w-xl mx-auto mb-8">
            Sans engagement. Annulable à tout moment.
          </p>

          {/* Toggle Mensuel/Annuel — pill style */}
          <div className="inline-flex items-center bg-[#F5F4F2] rounded-full p-1 gap-0.5">
            <button
              onClick={() => setAnnual(false)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                !annual ? "bg-white text-[#1A1A18] shadow-sm" : "text-[#9E9A97]"
              }`}
            >
              Mensuel
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
                annual ? "bg-white text-[#1A1A18] shadow-sm" : "text-[#9E9A97]"
              }`}
            >
              Annuel
              <span className="bg-[#FF6600]/10 text-[#FF6600] text-[10px] font-black px-2 py-0.5 rounded-full">-40%</span>
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Grid */}
      <section className="titan-container mt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gratuit */}
          <div className="titan-card flex flex-col">
            <div className="h-7 mb-3" />
            <h3 className="font-bold text-xl mb-2 text-[#1A1A18]">Gratuit</h3>
            <div className="text-5xl font-black tracking-[-0.02em] text-[#1A1A18]">0€</div>
            <p className="text-[#6B6967] text-sm mt-1">/mois</p>
            <p className="titan-lead mb-8 mt-3">Pour découvrir BrandId, sans carte bancaire.</p>
            <div className="flex flex-col gap-3 mb-8">
              {["2 brand books", "2 membres par workspace", "Assets Hub illimité", "Page publique partageable", "Brand Score automatique"].map(f => (
                <div key={f} className="flex items-center gap-3 text-sm text-[#1A1A18]"><span className="text-[#FF6600]">✓</span>{f}</div>
              ))}
              {["Liens de partage permanents", "Analytics"].map(f => (
                <div key={f} className="flex items-center gap-3 text-sm text-[#9E9A97]"><span>✕</span>{f}</div>
              ))}
            </div>
            <button onClick={() => navigate("/register")} className="titan-cta-ghost mt-auto w-full">
              Commencer gratuitement
            </button>
          </div>

          {/* Pro */}
          <div className="titan-card-dark flex flex-col relative overflow-hidden">
            <div className="h-7 mb-3">
              <span className="inline-block bg-[#FF6600]/15 text-[#FFA94D] text-[10px] font-black uppercase tracking-[0.08em] px-3 py-1 rounded-full">
                Recommandé
              </span>
            </div>
            <h3 className="font-bold text-xl mb-2">Pro</h3>
            <div className="text-5xl font-black tracking-[-0.02em]">{proPrice}</div>
            <p className="text-white/55 text-sm mt-1">{priceSuffix}</p>
            <p className="text-white/55 text-sm mb-8 mt-3 leading-relaxed">Pour les agences qui livrent régulièrement.</p>
            <div className="flex flex-col gap-3 mb-8">
              {["Brand books illimités", "5 membres par workspace", "Liens de partage permanents", "Analytics visiteurs", "Mode présentation plein écran", "Historique des modifications"].map(f => (
                <div key={f} className="flex items-center gap-3 text-sm text-white"><span className="text-[#FFA94D]">✓</span>{f}</div>
              ))}
            </div>
            <button onClick={() => navigate("/register?plan=pro")} className="titan-cta-orange mt-auto w-full">
              Passer au Pro
            </button>
          </div>

          {/* Studio */}
          <div className="titan-card flex flex-col">
            <div className="h-7 mb-3" />
            <h3 className="font-bold text-xl mb-2 text-[#1A1A18]">Studio</h3>
            <div className="text-5xl font-black tracking-[-0.02em] text-[#1A1A18]">{studioPrice}</div>
            <p className="text-[#6B6967] text-sm mt-1">{priceSuffix}</p>
            <p className="titan-lead mb-8 mt-3">Pour les studios et grandes agences.</p>
            <div className="flex flex-col gap-3 mb-8">
              {["Tout Pro inclus", "Membres illimités", "Support prioritaire", "Onboarding personnalisé"].map(f => (
                <div key={f} className="flex items-center gap-3 text-sm text-[#1A1A18]"><span className="text-[#FF6600]">✓</span>{f}</div>
              ))}
            </div>
            <button onClick={() => window.location.href = "mailto:studio@brandid.online"} className="titan-cta-ghost mt-auto w-full">
              Contacter l'équipe
            </button>
          </div>
        </div>
        <p className="text-center text-[#9E9A97] text-xs pt-6">💳 Paiement sécurisé par carte bancaire</p>
      </section>

      {/* Comparison table */}
      <section className="titan-container mt-6 mb-16">
        <div className="titan-card">
          <h2 className="titan-h2 text-center mb-8">Comparaison détaillée</h2>
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-wide text-[#9E9A97]">
                  <th className="text-left font-medium py-3 px-2" style={{ width: "40%" }}>Fonctionnalité</th>
                  <th className="text-left font-medium py-3 px-2">Gratuit</th>
                  <th className="text-left font-medium py-3 px-2">Pro</th>
                  <th className="text-left font-medium py-3 px-2">Studio</th>
                </tr>
              </thead>
              <tbody className="text-[#6B6967]">
                {features.map((r, i) => (
                  <tr key={r.feat} className={i > 0 ? "border-t-[0.5px] border-[rgba(0,0,0,0.06)]" : ""}>
                    <td className="py-3 px-2 text-[#1A1A18] font-medium">{r.feat}</td>
                    <td className="py-3 px-2">{renderVal(r.free)}</td>
                    <td className="py-3 px-2">{renderVal(r.pro)}</td>
                    <td className="py-3 px-2">{renderVal(r.studio)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PricingPage;
