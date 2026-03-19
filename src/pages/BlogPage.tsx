import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { toast } from "sonner";

const BlogPage = () => {
  usePageMeta({ title: "Blog — BrandId", description: "Ressources & insights pour les agences créatives.", robots: "index, follow" });

  const articles = [
    { icon: "🎨", bg: "bg-accent", tag: "Branding", tagClass: "bg-accent text-accent-foreground border border-brand-border", time: "8 min", title: "Pourquoi votre charte PDF est déjà obsolète", desc: "Un PDF de 40 pages non à jour, des assets éparpillés… comment les agences perdent du temps.", date: "Mars 2026" },
    { icon: "✓", bg: "bg-purple-soft", tag: "Collaboration", tagClass: "bg-purple-soft text-[#5B21B6]", time: "6 min", title: "Validation client : comment éviter les boucles d'emails", desc: "3 allers-retours, des commentaires dans Word… Découvrez un workflow structuré.", date: "Février 2026" },
    { icon: "🔗", bg: "bg-success/10", tag: "Assets", tagClass: "bg-success/10 text-success", time: "5 min", title: "Live CDN Links : fini les 'quelle version du logo ?'", desc: "Comment une URL permanente résout un problème que les agences ont depuis toujours.", date: "Janvier 2026" },
    { icon: "📊", bg: "bg-info/10", tag: "Stratégie", tagClass: "bg-info/10 text-info", time: "10 min", title: "Brand book vs charte graphique : quelle différence ?", desc: "Une charte définit les règles visuelles. Un brand book les contextualise.", date: "Décembre 2025" },
    { icon: "🌍", bg: "bg-[#FFFBEB]", tag: "Afrique", tagClass: "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]", time: "7 min", title: "Le marché du branding en Côte d'Ivoire : état des lieux 2026", desc: "Abidjan compte plus de 200 agences. Comment se démarquer.", date: "Novembre 2025" },
    { icon: "🚀", bg: "bg-error/10", tag: "Productivité", tagClass: "bg-error/10 text-error", time: "4 min", title: "Livrer un brand book professionnel en moins d'une journée", desc: "Avec les bons outils, passer d'un brief à un brand book livré ne prend plus 2 semaines.", date: "Octobre 2025" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Blog</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Ressources & insights</h1>
          <p className="text-[16px] text-muted-foreground max-w-[420px] mx-auto">Branding, identité visuelle, gestion de clients. Pensé pour les agences et créatifs.</p>
        </div>
      </div>
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {articles.map((a) => (
              <div
                key={a.title}
                onClick={() => toast.info("Article bientôt disponible ✓")}
                className="bg-card border border-border rounded-[14px] overflow-hidden cursor-pointer hover:border-primary hover:shadow-[0_4px_16px_hsl(24_100%_50%/0.08)] transition-all"
                style={{ borderWidth: "0.5px" }}
              >
                <div className={`h-40 flex items-center justify-center text-[48px] ${a.bg}`}>{a.icon}</div>
                <div className="p-5">
                  <div className="flex gap-2 mb-2.5">
                    <span className={`inline-flex rounded-full px-3 py-1 text-[12px] font-medium ${a.tagClass}`}>{a.tag}</span>
                    <span className="text-[12px] text-muted-foreground self-center">{a.time}</span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-foreground mb-2">{a.title}</h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">{a.desc}</p>
                  <div className="mt-3 text-[12px] text-muted-foreground">Gali Studio · {a.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default BlogPage;
