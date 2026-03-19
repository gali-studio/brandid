import { useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const TemplatesPage = () => {
  usePageMeta({ title: "Templates — BrandId", description: "4 templates de brand books pensés pour les agences.", robots: "index, follow" });
  const navigate = useNavigate();

  const templates = [
    { name: "Complet", badge: "Recommandé", badgeClass: "bg-success/10 text-success", chapters: 12, desc: "Pour les chartes complètes.", details: "Identité · Logo · Couleurs · Typo · Iconographie · Photo · Mise en page · Papeterie · Digital · Réseaux · Ton de voix · Applications", bgColor: "bg-muted", sqColor: "bg-primary", barColor: "bg-border" },
    { name: "Essentiel", badge: "Populaire", badgeClass: "bg-info/10 text-info", chapters: 8, desc: "Périmètre bien défini.", details: "Identité · Logo · Couleurs · Typo · Photo · Digital · Réseaux · Ton de voix", bgColor: "bg-[#F0FDF4]", sqColor: "bg-success", barColor: "bg-[#BBF7D0]" },
    { name: "Minimal", badge: "Simple", badgeClass: "bg-secondary text-muted-foreground", chapters: 4, desc: "Logo + charte de base.", details: "Logo · Couleurs · Typographie · Usages", bgColor: "bg-[#F5F3FF]", sqColor: "bg-[#7C3AED]", barColor: "bg-[#DDD6FE]" },
    { name: "Startup", badge: "Agile", badgeClass: "bg-accent text-accent-foreground", chapters: 5, desc: "Pour les jeunes marques.", details: "Identité · Logo · Couleurs · Digital · Ton de voix", bgColor: "bg-[#FFF7ED]", sqColor: "bg-[#EA580C]", barColor: "bg-brand-border" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Templates</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Choisissez votre point de départ</h1>
          <p className="text-[16px] text-muted-foreground max-w-[420px] mx-auto">4 templates pensés pour les agences et créatifs. Entièrement personnalisables.</p>
        </div>
      </div>
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {templates.map((t) => (
              <div
                key={t.name}
                onClick={() => navigate(`/brand/new?template=${t.name.toLowerCase()}`)}
                className="bg-card border border-border rounded-[14px] overflow-hidden cursor-pointer hover:border-primary hover:-translate-y-0.5 transition-all"
                style={{ borderWidth: "0.5px" }}
              >
                {/* Preview */}
                <div className={`h-[140px] p-4 flex flex-col gap-1.5 ${t.bgColor}`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-10 h-10 rounded-lg ${t.sqColor}`} />
                    <div className="flex-1">
                      <div className={`h-2 rounded ${t.barColor} w-[70%] mb-1.5`} />
                      <div className={`h-2 rounded ${t.barColor} w-[40%]`} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 mt-2">
                    <div className={`h-2 rounded ${t.barColor}`} />
                    <div className={`h-2 rounded ${t.barColor}`} />
                    <div className={`h-2 rounded ${t.barColor} w-[60%]`} />
                  </div>
                </div>
                {/* Info */}
                <div className="p-3.5">
                  <div className="flex justify-between mb-1.5">
                    <h3 className="text-[15px] font-semibold text-foreground">{t.name}</h3>
                    <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${t.badgeClass}`}>{t.badge}</span>
                  </div>
                  <p className="text-[13px] text-muted-foreground mb-1.5">{t.chapters} chapitres · {t.desc}</p>
                  <div className="text-[11px] text-muted-foreground">{t.details}</div>
                </div>
              </div>
            ))}
          </div>
          {/* Studio CTA */}
          <div className="mt-9 bg-muted border border-border rounded-[14px] p-7 text-center" style={{ borderWidth: "0.5px" }}>
            <h3 className="text-[18px] font-semibold text-foreground mb-2">Templates personnalisés sur le plan Studio</h3>
            <p className="text-[14px] text-muted-foreground max-w-[360px] mx-auto mb-4">Sauvegardez la structure de n'importe quel brand book comme template réutilisable.</p>
            <button onClick={() => navigate("/pricing")} className="inline-flex items-center px-5 py-2.5 bg-primary text-primary-foreground rounded-[10px] text-[13px] font-semibold hover:opacity-90 transition-opacity">
              Voir le plan Studio →
            </button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default TemplatesPage;
