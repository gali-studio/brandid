import { useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const TemplatesPage = () => {
  usePageMeta({ title: "Templates — BrandId", description: "4 templates de brand books pensés pour les agences.", robots: "index, follow" });
  const navigate = useNavigate();

  const templates = [
    { name: "Complet", badge: "Recommended", badgeBg: "bg-primary text-on-primary", chapters: 12, desc: "Pour les chartes complètes.", items: ["Identité & positionnement", "Logo & déclinaisons", "Système couleurs complet"], more: "+9 chapters", color: "#ff6600" },
    { name: "Design System", badge: "Design System", badgeBg: "bg-[hsl(258_90%_66%/0.1)] text-[hsl(258_90%_66%)]", chapters: 17, desc: "Design system complet façon Atlassian.", items: ["Design Tokens (3 layers)", "Composants & Patterns", "Motion & Accessibilité"], more: "+14 chapters", color: "#8B5CF6" },
    { name: "Essentiel", badge: "Popular", badgeBg: "bg-foreground text-surface", chapters: 8, desc: "Périmètre bien défini.", items: ["Identité de marque", "Logo principal", "Palette & typographie"], more: "+5 chapters", color: "#16A34A", selected: true },
    { name: "Minimal", chapters: 4, desc: "Logo + charte de base.", items: ["Logo", "Couleurs", "Typographie"], more: "+1 chapter", color: "#7C3AED" },
    { name: "Startup", badge: "Agile", badgeBg: "bg-primary-container/20 text-primary-container", chapters: 5, desc: "Pour les jeunes marques.", items: ["Identité rapide", "Logo", "Couleurs & digital"], more: "+2 chapters", color: "#EA580C" },
  ];

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* Hero */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card">
          <span className="titan-eyebrow">Foundation Selection</span>
          <h1 className="titan-h1 mt-3 mb-3">
            Choisissez votre point de départ
          </h1>
          <p className="titan-lead max-w-xl">4 templates pensés pour les agences. Entièrement personnalisables.</p>
        </div>
      </section>

      {/* Grid */}
      <section className="titan-container mt-6">
        <div className="titan-card">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((t) => (
              <div
                key={t.name}
                onClick={() => navigate(`/brand/new?template=${t.name.toLowerCase()}`)}
                className={`bg-[#F5F4F2] p-5 rounded-2xl cursor-pointer transition-all hover:bg-white ${t.selected ? "ring-2 ring-[#FF6600]" : ""}`}
                style={{ border: "0.5px solid rgba(0,0,0,0.06)" }}
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white mb-4 relative p-4">
                  <div className="flex items-center gap-2 mb-3 relative">
                    <div className="w-8 h-8 rounded-lg" style={{ background: t.color }} />
                    <div className="flex-1">
                      <div className="h-2 rounded bg-[#EDEDEC] w-3/4 mb-1.5" />
                      <div className="h-2 rounded bg-[#EDEDEC] w-1/2" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 relative">
                    <div className="h-2 rounded bg-[#EDEDEC]" />
                    <div className="h-2 rounded bg-[#EDEDEC]" />
                    <div className="h-2 rounded bg-[#EDEDEC] w-3/5" />
                  </div>
                  {t.badge && (
                    <div className={`absolute top-3 right-3 ${t.badgeBg} px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-[0.05em]`}>
                      {t.badge}
                    </div>
                  )}
                  {t.selected && (
                    <div className="absolute bottom-3 left-3 w-5 h-5 bg-[#FF6600] text-white rounded-full flex items-center justify-center text-[10px]">✓</div>
                  )}
                </div>
                <h3 className="text-sm font-bold text-[#1A1A18] mb-1">{t.name}</h3>
                <p className="text-xs text-[#6B6967] mb-3">{t.chapters} chapitres · {t.desc}</p>
                <div className="flex flex-col gap-1.5">
                  {t.items.map(item => (
                    <div key={item} className="flex items-center gap-2 text-[11px] text-[#6B6967]">
                      <span className="text-[#FF6600] text-[12px]">●</span>{item}
                    </div>
                  ))}
                  <div className="text-[#9E9A97] text-[11px] mt-1">{t.more}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom template */}
      <section className="titan-container mt-6 mb-16">
        <div className="titan-card text-center">
          <div className="text-[#FF6600] text-3xl mb-3">✨</div>
          <h3 className="titan-h2 mb-2">Templates personnalisés sur Studio</h3>
          <p className="titan-lead max-w-md mx-auto mb-6">Sauvegardez n'importe quel brand book comme template réutilisable.</p>
          <button onClick={() => navigate("/pricing")} className="titan-cta-orange">
            Voir le plan Studio
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default TemplatesPage;
