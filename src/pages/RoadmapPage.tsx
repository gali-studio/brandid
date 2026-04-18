import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const RoadmapPage = () => {
  usePageMeta({ title: "Roadmap — BrandId", description: "Ce qui arrive prochainement sur BrandId.", robots: "index, follow" });

  const columns = [
    {
      quarter: "Q2 2026", label: "En cours", icon: "🔨", dotColor: "bg-primary-container",
      items: [
        { title: "Import PDF → sections", badge: "Dev", badgeBg: "bg-primary-container/10 text-primary" },
        { title: "Responsive mobile complet", badge: "Dev", badgeBg: "bg-primary-container/10 text-primary" },
        { title: "Webhook personnalisé", badge: "Dev", badgeBg: "bg-primary-container/10 text-primary" },
      ],
    },
    {
      quarter: "Q3 2026", label: "Planifié", icon: "📅", dotColor: "bg-warning",
      items: [
        { title: "IA — génération de sections", badge: "Planifié", badgeBg: "bg-warning/10 text-warning" },
        { title: "Export PDF haute qualité", badge: "Planifié", badgeBg: "bg-warning/10 text-warning" },
        { title: "Templates personnalisés", badge: "Planifié", badgeBg: "bg-warning/10 text-warning" },
      ],
    },
    {
      quarter: "Q4 2026", label: "À l'étude", icon: "💡", dotColor: "bg-secondary",
      items: [
        { title: "Plugin Figma natif", badge: "À l'étude · 23 votes", badgeBg: "bg-surface-container/50 text-secondary" },
        { title: "Portail client white-label", badge: "À l'étude · 18 votes", badgeBg: "bg-surface-container/50 text-secondary" },
        { title: "Application mobile", badge: "À l'étude · 12 votes", badgeBg: "bg-surface-container/50 text-secondary" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      <div className="max-w-7xl mx-auto px-8 pt-40 pb-20">
        <h1 className="text-6xl md:text-8xl font-extrabold tracking-[-0.02em] leading-[0.9] text-foreground mb-6">Roadmap</h1>
        <p className="text-on-surface-variant text-lg leading-[1.6] max-w-lg">Notre feuille de route publique. Influencez les priorités.</p>
      </div>

      <div className="max-w-7xl mx-auto px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {columns.map((col) => (
            <div key={col.quarter}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-3 h-3 rounded-full ${col.dotColor}`} />
                <h3 className="text-lg font-bold text-foreground">{col.quarter} · {col.label}</h3>
              </div>
              <div className="flex flex-col gap-4">
                {col.items.map((item) => (
                  <div key={item.title} className="bg-surface-container-lowest p-6 rounded-xl hover:bg-white transition-all shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
                    <h4 className="text-sm font-bold text-foreground mb-2">{item.title}</h4>
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${item.badgeBg}`}>{item.badge}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feedback CTA */}
      <div className="max-w-7xl mx-auto px-8 pb-32">
        <div className="bg-surface-container-low rounded-xl p-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h3 className="text-xl font-bold text-foreground mb-2">Une idée ? Influencez la roadmap</h3>
            <p className="text-secondary text-sm">Votre feedback façonne le produit.</p>
          </div>
          <a href="mailto:brandid@galistudioci.com" className="bg-gradient-to-br from-primary to-primary-container text-on-primary px-8 py-3 rounded-[14px] font-bold active:scale-95 transition-transform duration-200 whitespace-nowrap">
            Soumettre une idée →
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default RoadmapPage;
