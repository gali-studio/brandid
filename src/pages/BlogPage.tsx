import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { toast } from "sonner";

const BlogPage = () => {
  usePageMeta({ title: "Blog — BrandId", description: "Ressources & insights pour les agences créatives.", robots: "index, follow" });

  const handleClick = () => toast.info("Article bientôt disponible ✓");

  const articles = [
    { tag: "BRANDING", color: "bg-primary-container", title: "Pourquoi votre charte PDF est déjà obsolète", author: "Gali Studio", date: "Mars 2026", time: "8 min" },
    { tag: "COLLABORATION", color: "bg-[#7C3AED]", title: "Validation client : comment éviter les boucles", author: "Gali Studio", date: "Fév 2026", time: "12 min" },
    { tag: "ASSETS", color: "bg-[#0891B2]", title: "Live CDN Links : fini le 'quelle version du logo ?'", author: "Gali Studio", date: "Jan 2026", time: "6 min" },
    { tag: "STRATÉGIE", color: "bg-primary", title: "Brand book vs charte graphique : quelle différence ?", author: "Gali Studio", date: "Déc 2025", time: "10 min" },
    { tag: "AFRIQUE", color: "bg-[#D97706]", title: "Marché du branding en Côte d'Ivoire : état 2026", author: "Gali Studio", date: "Nov 2025", time: "14 min" },
    { tag: "PRODUCTIVITÉ", color: "bg-[#16A34A]", title: "Livrer un brand book pro en moins d'une journée", author: "Gali Studio", date: "Oct 2025", time: "9 min" },
  ];

  return (
    <div className="min-h-screen bg-surface">
      <PublicNavbar />

      {/* Hero asymétrique */}
      <div className="max-w-7xl mx-auto px-8 pt-32 mb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-end">
          <div className="md:col-span-2">
            <div className="text-primary-container font-bold uppercase tracking-[0.05em] text-xs block mb-4">Insights & Resources</div>
            <h1 className="text-6xl md:text-8xl font-black tracking-[-0.02em] leading-[0.9] text-foreground">
              Resources &<br />insights
            </h1>
          </div>
          <p className="text-lg text-secondary leading-[1.6] max-w-sm">
            Branding, identité visuelle et gestion clients. Pensé pour les agences créatives modernes.
          </p>
        </div>
      </div>

      {/* Featured post */}
      <div className="max-w-7xl mx-auto px-8 mb-24">
        <div
          onClick={handleClick}
          className="group relative overflow-hidden rounded-xl h-[600px] flex items-end bg-surface-container-highest cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c1b1b]/80 via-transparent to-transparent" />
          <div className="relative p-12 max-w-4xl">
            <div className="flex items-center gap-4 mb-4">
              <span className="bg-primary-container text-on-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-[0.05em]">Strategy</span>
              <span className="text-white/80 text-sm">12 min read</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-extrabold text-white tracking-[-0.02em] leading-tight mb-6">
              Pourquoi votre charte PDF est déjà obsolète
            </h2>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-xs font-bold text-foreground">GS</div>
              <span className="text-white font-bold text-sm">Gali Studio</span>
              <span className="text-white/70 text-xs">Mars 2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Articles grid */}
      <div className="max-w-7xl mx-auto px-8 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
          {articles.map((a) => (
            <div key={a.title} onClick={handleClick} className="group cursor-pointer">
              {/* Image placeholder */}
              <div className="aspect-[4/3] rounded-xl overflow-hidden mb-6 bg-surface-container-high group-hover:bg-surface-container-highest transition-all duration-500" />

              <div className="flex justify-between items-center mb-4">
                <span className="text-primary-container font-bold uppercase text-[10px] tracking-[0.05em]">{a.tag}</span>
                <span className="text-secondary text-[11px]">⏱ {a.time} read</span>
              </div>

              <h3 className="text-2xl font-bold tracking-tight mb-4 group-hover:text-primary-container transition-colors text-foreground">{a.title}</h3>

              <div className="text-[11px] flex items-center gap-2">
                <span className="font-bold text-foreground">{a.author}</span>
                <span className="opacity-30">|</span>
                <span className="text-secondary">{a.date}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Load more */}
        <div className="mt-20 flex justify-center">
          <button
            onClick={() => toast.info("Plus d'articles bientôt disponibles ✓")}
            className="bg-surface-container-highest text-foreground px-10 py-4 rounded-xl font-bold hover:bg-primary-container hover:text-on-primary transition-all duration-300"
          >
            Load More Insights
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BlogPage;
