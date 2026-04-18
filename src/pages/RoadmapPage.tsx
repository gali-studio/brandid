import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const RoadmapPage = () => {
  usePageMeta({ title: "Roadmap — BrandId", description: "Ce qui arrive prochainement sur BrandId.", robots: "index, follow" });

  const columns = [
    {
      quarter: "Q2 2026", label: "En cours", dotColor: "bg-[#FF6600]",
      items: [
        { title: "Import PDF → sections", badge: "Dev", badgeBg: "bg-[rgba(255,102,0,0.1)] text-[#FF6600]" },
        { title: "Responsive mobile complet", badge: "Dev", badgeBg: "bg-[rgba(255,102,0,0.1)] text-[#FF6600]" },
        { title: "Webhook personnalisé", badge: "Dev", badgeBg: "bg-[rgba(255,102,0,0.1)] text-[#FF6600]" },
      ],
    },
    {
      quarter: "Q3 2026", label: "Planifié", dotColor: "bg-[#F59E0B]",
      items: [
        { title: "IA — génération de sections", badge: "Planifié", badgeBg: "bg-[rgba(245,158,11,0.1)] text-[#d97706]" },
        { title: "Export PDF haute qualité", badge: "Planifié", badgeBg: "bg-[rgba(245,158,11,0.1)] text-[#d97706]" },
        { title: "Templates personnalisés", badge: "Planifié", badgeBg: "bg-[rgba(245,158,11,0.1)] text-[#d97706]" },
      ],
    },
    {
      quarter: "Q4 2026", label: "À l'étude", dotColor: "bg-[#7C3AED]",
      items: [
        { title: "Plugin Figma natif", badge: "À l'étude · 23 votes", badgeBg: "bg-[rgba(124,58,237,0.1)] text-[#7c3aed]" },
        { title: "Portail client white-label", badge: "À l'étude · 18 votes", badgeBg: "bg-[rgba(124,58,237,0.1)] text-[#7c3aed]" },
        { title: "Application mobile", badge: "À l'étude · 12 votes", badgeBg: "bg-[rgba(124,58,237,0.1)] text-[#7c3aed]" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card">
          <span className="titan-eyebrow">Roadmap publique</span>
          <h1 className="titan-h1 mt-3 mb-3">Roadmap</h1>
          <p className="titan-lead max-w-xl">Notre feuille de route publique. Influencez les priorités.</p>
        </div>
      </section>

      <section className="titan-container mt-6">
        <div className="titan-card">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {columns.map((col) => (
              <div key={col.quarter}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                  <h3 className="text-sm font-bold text-[#1A1A18]">{col.quarter} · {col.label}</h3>
                </div>
                <div className="flex flex-col gap-3">
                  {col.items.map((item) => (
                    <div key={item.title} className="titan-card-inner !p-4">
                      <h4 className="text-sm font-semibold text-[#1A1A18] mb-2">{item.title}</h4>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeBg}`}>{item.badge}</span>
                    </div>
                  ))}
                </div>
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
          <a href="mailto:brandid@galistudioci.com" className="titan-cta-orange whitespace-nowrap">
            Soumettre une idée →
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RoadmapPage;
