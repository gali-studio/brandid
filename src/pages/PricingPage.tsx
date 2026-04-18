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
    description: "Comparez les plans Starter, Pro et Studio de BrandId.",
    robots: "index, follow",
  });

  const proPrice = annual ? "6€" : "10€";
  const studioPrice = annual ? "18€" : "22€";

  const features = [
    { feat: "Brand books", free: "2", pro: "Illimités", studio: "Illimités" },
    { feat: "Membres", free: "2", pro: "5", studio: "Illimités" },
    { feat: "Assets Hub", free: true, pro: true, studio: true },
    { feat: "Page publique partageable", free: true, pro: true, studio: true },
    { feat: "Brand Score automatique", free: true, pro: true, studio: true },
    { feat: "Commentaires & validation", free: true, pro: true, studio: true },
    { feat: "Éditeur de blocs riche", free: true, pro: true, studio: true },
    { feat: "Live CDN Links", free: false, pro: true, studio: true },
    { feat: "Analytics visiteurs + heatmap", free: false, pro: true, studio: true },
    { feat: "Mode présentation", free: false, pro: true, studio: true },
    { feat: "Comparaison de versions", free: false, pro: true, studio: true },
    { feat: "Marque blanche", free: false, pro: false, studio: true },
    { feat: "API + Webhooks", free: false, pro: false, studio: true },
    { feat: "Intégrations Figma · Canva · Slack", free: false, pro: false, studio: true },
  ];

  const renderVal = (v: boolean | string) => {
    if (v === true) return <span className="text-primary-container text-lg">✓</span>;
    if (v === false) return <span className="opacity-20 text-lg">✕</span>;
    return <span className="text-foreground font-medium">{v}</span>;
  };

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PricingJsonLd />
      <PublicNavbar />

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-8 pt-40 pb-24 text-center">
        <div className="inline-block bg-surface-container-high text-primary-container font-bold text-xs tracking-[0.05em] uppercase px-4 py-1.5 rounded-full mb-6">
          Flexible Plans
        </div>
        <h1 className="text-6xl md:text-7xl font-black tracking-[-0.02em] leading-[0.9] mb-8 text-foreground">
          Simple pricing,<br />limitless potential.
        </h1>
        <p className="text-secondary text-lg max-w-2xl mx-auto mb-12 leading-[1.6]">
          Sans engagement, payez par mois, annulez à tout moment.
        </p>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-4 mb-20">
          <span className={`text-sm font-semibold ${!annual ? "text-foreground" : "opacity-60"}`}>Monthly</span>
          <button
            onClick={() => setAnnual(!annual)}
            className="bg-surface-container-highest rounded-full p-1 w-14 h-7 relative transition-colors"
          >
            <div
              className={`w-5 h-5 bg-primary-container rounded-full transition-transform duration-200 ${annual ? "translate-x-7" : "translate-x-0"}`}
            />
          </button>
          <span className={`text-sm font-semibold flex items-center gap-2 ${annual ? "text-foreground" : "opacity-60"}`}>
            Annual
            <span className="bg-primary/10 text-primary text-[10px] font-black px-2 rounded-full">-20%</span>
          </span>
        </div>
      </div>

      {/* Pricing Grid */}
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-8 pb-32">
        {/* Starter */}
        <div className="bg-surface-container-low p-10 rounded-xl">
          <h3 className="font-bold text-xl mb-2 text-foreground">Starter</h3>
          <div className="text-5xl font-black tracking-[-0.02em] text-foreground">0€<span className="text-secondary text-sm">/mo</span></div>
          <p className="text-secondary text-sm mb-10 leading-[1.6] mt-2">Pour découvrir BrandId, sans carte bancaire.</p>
          <div className="flex flex-col gap-4 mb-10">
            {["2 brand books", "2 membres par workspace", "Assets Hub illimité", "Page publique partageable", "Brand Score automatique"].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm"><span className="text-primary-container text-xl">✓</span>{f}</div>
            ))}
            {["Live CDN Links", "Analytics"].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm opacity-40"><span className="text-xl">✕</span>{f}</div>
            ))}
          </div>
          <button onClick={() => navigate("/register")} className="bg-surface-container-highest text-foreground w-full py-4 rounded-[14px] font-bold">
            Commencer gratuitement
          </button>
        </div>

        {/* Pro */}
        <div className="bg-foreground text-surface p-10 rounded-xl relative overflow-hidden shadow-2xl z-10">
          <div className="absolute top-6 right-[-35px] bg-primary-container text-on-primary text-[10px] font-black py-1 px-10 rotate-45 tracking-[0.05em] uppercase">
            Popular
          </div>
          <h3 className="font-bold text-xl mb-2">Pro</h3>
          <div className="text-5xl font-black tracking-[-0.02em]">{proPrice}<span className="text-secondary text-sm">/mo</span></div>
          <p className="text-white/60 text-sm mb-10 leading-[1.6] mt-2">Pour les agences qui livrent régulièrement.</p>
          <div className="flex flex-col gap-4 mb-10">
            {["Brand books illimités", "5 membres par workspace", "Live CDN Links permanents", "Analytics visiteurs + heatmap", "Mode présentation plein écran", "Comparaison de versions"].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm text-white"><span className="text-primary-container text-xl">✓</span>{f}</div>
            ))}
          </div>
          <button onClick={() => navigate("/register?plan=pro")} className="bg-gradient-to-br from-primary to-primary-container text-on-primary w-full py-4 rounded-[14px] font-bold">
            Passer au Pro
          </button>
        </div>

        {/* Studio */}
        <div className="bg-surface-container-low p-10 rounded-xl">
          <h3 className="font-bold text-xl mb-2 text-foreground">Studio</h3>
          <div className="text-5xl font-black tracking-[-0.02em] text-foreground">{studioPrice}<span className="text-secondary text-sm">/mo</span></div>
          <p className="text-secondary text-sm mb-10 leading-[1.6] mt-2">Pour les studios et grandes agences.</p>
          <div className="flex flex-col gap-4 mb-10">
            {["Tout Pro inclus", "Membres illimités", "Marque blanche", "API + Webhooks", "Intégrations Figma · Canva · Slack", "Support prioritaire"].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm"><span className="text-primary text-xl">✓</span>{f}</div>
            ))}
          </div>
          <button onClick={() => window.location.href = "mailto:brandid@galistudioci.com"} className="bg-surface-container-highest text-foreground w-full py-4 rounded-[14px] font-bold">
            Contacter l'équipe
          </button>
        </div>
      </div>

      <p className="text-center text-secondary text-sm pb-8">💳 Carte · Wave · Orange Money · MTN MoMo via CinetPay</p>

      {/* Comparison table */}
      <div className="max-w-7xl mx-auto px-8 mt-32 pb-32">
        <h2 className="text-4xl font-black tracking-[-0.02em] text-center mb-16 text-foreground">Comparaison détaillée</h2>
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_12px_40px_rgba(28,27,27,0.04)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-container-low">
                <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.05em] font-bold text-foreground/60" style={{ width: "40%" }}>Fonctionnalité</th>
                <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.05em] font-bold text-foreground/60">Gratuit</th>
                <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.05em] font-bold text-foreground/60">Pro</th>
                <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.05em] font-bold text-foreground/60">Studio</th>
              </tr>
            </thead>
            <tbody>
              {features.map((r) => (
                <tr key={r.feat} className="hover:bg-surface-container transition-colors">
                  <td className="px-6 py-4 text-foreground">{r.feat}</td>
                  <td className="px-6 py-4">{renderVal(r.free)}</td>
                  <td className="px-6 py-4">{renderVal(r.pro)}</td>
                  <td className="px-6 py-4">{renderVal(r.studio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PricingPage;
