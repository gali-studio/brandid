import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const RoadmapPage = () => {
  usePageMeta({ title: "Roadmap — BrandId", description: "Ce qui arrive prochainement sur BrandId.", robots: "index, follow" });

  const columns = [
    {
      quarter: "Q2 2026", label: "En cours", dotColor: "bg-primary",
      items: [
        { title: "Import PDF → sections", badge: "Dev", badgeClass: "bg-info/10 text-info" },
        { title: "Responsive mobile complet", badge: "Dev", badgeClass: "bg-info/10 text-info" },
        { title: "Webhook personnalisé", badge: "Dev", badgeClass: "bg-info/10 text-info" },
      ],
    },
    {
      quarter: "Q3 2026", label: "Planifié", dotColor: "bg-warning",
      items: [
        { title: "IA — génération de sections", badge: "Planifié", badgeClass: "bg-accent text-accent-foreground" },
        { title: "Export PDF haute qualité", badge: "Planifié", badgeClass: "bg-accent text-accent-foreground" },
        { title: "Templates personnalisés", badge: "Planifié", badgeClass: "bg-accent text-accent-foreground" },
      ],
    },
    {
      quarter: "Q4 2026", label: "À l'étude", dotColor: "bg-muted-foreground",
      items: [
        { title: "Plugin Figma natif", badge: "À l'étude", badgeClass: "bg-secondary text-muted-foreground" },
        { title: "Portail client white-label", badge: "À l'étude", badgeClass: "bg-secondary text-muted-foreground" },
        { title: "Application mobile", badge: "À l'étude", badgeClass: "bg-secondary text-muted-foreground" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Roadmap</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Ce qui arrive prochainement</h1>
          <p className="text-[16px] text-muted-foreground max-w-[420px] mx-auto">Notre feuille de route publique. Influencez les priorités.</p>
        </div>
      </div>
      <section className="py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            {columns.map((col) => (
              <div key={col.quarter}>
                <div className="flex items-center gap-2 mb-3.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                  <h3 className="text-[15px] font-semibold text-foreground">{col.quarter} · {col.label}</h3>
                </div>
                <div className="flex flex-col gap-3">
                  {col.items.map((item) => (
                    <div key={item.title} className="bg-card border border-border rounded-xl p-4" style={{ borderWidth: "0.5px" }}>
                      <h4 className="text-[14px] font-semibold text-foreground mb-1">{item.title}</h4>
                      <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${item.badgeClass}`}>{item.badge}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {/* Idea CTA */}
          <div className="mt-10 bg-accent border border-brand-border rounded-[14px] p-7 text-center">
            <h3 className="text-[18px] font-semibold text-foreground mb-2">Une idée ? Influencez la roadmap</h3>
            <p className="text-[14px] text-muted-foreground mb-4">Votre feedback façonne le produit.</p>
            <a href="mailto:brandid@galistudioci.com" className="inline-flex items-center px-5 py-2.5 bg-primary text-primary-foreground rounded-[10px] text-[13px] font-semibold hover:opacity-90 transition-opacity">
              Soumettre une idée →
            </a>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default RoadmapPage;
