import { Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import ScrollToTop from "@/components/blog/ScrollToTop";
import { usePageMeta } from "@/hooks/usePageMeta";
import { blogArticles } from "@/data/blogArticles";

const BlogPage = () => {
  usePageMeta({ title: "Blog — BrandId", description: "Ressources & insights pour les agences créatives.", robots: "index, follow" });

  const featured = blogArticles[0];
  const rest = blogArticles.slice(1);

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* Hero — Titan Pro */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card">
          <span className="titan-eyebrow">Insights & Resources</span>
          <h1 className="titan-h1 mt-3 mb-4">
            Ressources & insights
          </h1>
          <p className="titan-lead max-w-xl">
            Branding, identité visuelle et gestion clients. Pensé pour les agences créatives modernes.
          </p>
        </div>
      </section>

      {/* Featured post */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mb-16 sm:mb-24">
        <Link
          to={`/blog/${featured.slug}`}
          className="group relative overflow-hidden rounded-xl h-[350px] sm:h-[500px] md:h-[600px] flex items-end bg-surface-container-highest cursor-pointer block"
        >
          <img
            src={featured.image}
            alt={featured.title}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c1b1b]/80 via-transparent to-transparent" />
          <div className="relative p-6 sm:p-10 md:p-12 max-w-4xl">
            <div className="flex items-center gap-4 mb-4">
              <span className={`${featured.tagColor} text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-[0.05em]`}>{featured.tag}</span>
              <span className="text-white/80 text-sm">{featured.readTime} read</span>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-6xl font-extrabold text-white tracking-[-0.02em] leading-tight mb-4 sm:mb-6">
              {featured.title}
            </h2>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-xs font-bold text-foreground">B</div>
              <span className="text-white font-bold text-sm">{featured.author}</span>
              <span className="text-white/70 text-xs">{featured.date}</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Articles grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-24 sm:pb-32">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 sm:gap-x-8 gap-y-12 sm:gap-y-16">
          {rest.map((a) => (
            <Link key={a.slug} to={`/blog/${a.slug}`} className="group block">
              {/* Image */}
              <div className="aspect-[4/3] rounded-xl overflow-hidden mb-5 sm:mb-6 bg-surface-container-high">
                <img
                  src={a.image}
                  alt={a.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  width={600}
                  height={450}
                />
              </div>

              <div className="flex justify-between items-center mb-3 sm:mb-4">
                <span className="text-primary-container font-bold uppercase text-[10px] tracking-[0.05em]">{a.tag}</span>
                <span className="text-secondary text-[11px]">⏱ {a.readTime} read</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-3 sm:mb-4 group-hover:text-primary-container transition-colors text-foreground">{a.title}</h3>

              <div className="text-[11px] flex items-center gap-2">
                <span className="font-bold text-foreground">{a.author}</span>
                <span className="opacity-30">|</span>
                <span className="text-secondary">{a.date}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default BlogPage;
