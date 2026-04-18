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
      <div className="max-w-7xl mx-auto px-8 pt-40 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="text-primary-container text-xs font-bold uppercase tracking-[0.05em] mb-4">Foundation Selection</div>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-[-0.02em] leading-[1.1] text-foreground">
              Choisissez votre<br />point de départ
            </h1>
          </div>
          <p className="text-secondary text-lg max-w-sm leading-[1.6]">4 templates pensés pour les agences. Entièrement personnalisables.</p>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {templates.map((t) => (
            <div
              key={t.name}
              onClick={() => navigate(`/brand/new?template=${t.name.toLowerCase()}`)}
              className={`bg-surface-container-lowest p-6 rounded-xl cursor-pointer hover:ring-2 hover:ring-primary-container/20 transition-all ${t.selected ? "ring-2 ring-primary" : ""}`}
            >
              {/* Preview */}
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-surface-container-low mb-6 relative p-4">
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/10 to-transparent" />
                {/* Simulated bars */}
                <div className="flex items-center gap-2 mb-3 relative">
                  <div className="w-8 h-8 rounded-lg" style={{ background: t.color }} />
                  <div className="flex-1">
                    <div className="h-2 rounded bg-surface-container-high w-3/4 mb-1.5" />
                    <div className="h-2 rounded bg-surface-container-high w-1/2" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 relative">
                  <div className="h-2 rounded bg-surface-container-high" />
                  <div className="h-2 rounded bg-surface-container-high" />
                  <div className="h-2 rounded bg-surface-container-high w-3/5" />
                </div>
                {t.badge && (
                  <div className={`absolute top-4 right-4 ${t.badgeBg} px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.05em]`}>
                    {t.badge}
                  </div>
                )}
                {t.selected && (
                  <div className="absolute bottom-4 left-4 w-6 h-6 bg-primary-container text-on-primary rounded-full flex items-center justify-center text-xs">✓</div>
                )}
              </div>

              <h3 className="text-lg font-bold text-foreground mb-1">{t.name}</h3>
              <p className="text-sm text-foreground/60 mb-3">{t.chapters} chapitres · {t.desc}</p>
              <div className="flex flex-col gap-1.5">
                {t.items.map(item => (
                  <div key={item} className="flex items-center gap-2 text-xs text-foreground/50">
                    <span className="text-primary text-[14px]">●</span>{item}
                  </div>
                ))}
                <div className="text-foreground/40 text-xs mt-1">{t.more}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer wizard sticky */}
      <div className="sticky bottom-0 bg-surface/80 backdrop-blur-[24px] py-8 px-12">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button onClick={() => navigate(-1)} className="bg-surface-container-highest rounded-[14px] px-6 py-3 font-bold text-foreground flex items-center gap-2">
            ← Retour
          </button>
          <button onClick={() => navigate("/brand/new")} className="bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-[14px] font-bold px-8 py-3 shadow-lg active:scale-95 transition-transform duration-200 flex items-center gap-2">
            Continuer →
          </button>
        </div>
      </div>

      {/* Custom template */}
      <div className="max-w-7xl mx-auto px-8 py-16">
        <div className="bg-surface-container-low rounded-xl p-10 text-center">
          <div className="text-primary text-3xl mb-4">✨</div>
          <h3 className="text-xl font-bold text-foreground mb-2">Templates personnalisés sur Studio</h3>
          <p className="text-secondary text-sm max-w-sm mx-auto mb-6">Sauvegardez n'importe quel brand book comme template réutilisable.</p>
          <button onClick={() => navigate("/pricing")} className="bg-gradient-to-br from-primary to-primary-container text-on-primary px-6 py-3 rounded-[14px] font-bold">
            Voir le plan Studio
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TemplatesPage;
