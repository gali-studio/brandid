import { Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import PageHero from "@/components/public/PageHero";
import Footer from "@/components/shared/Footer";
import ScrollToTop from "@/components/blog/ScrollToTop";
import { usePageMeta } from "@/hooks/usePageMeta";
import { blogArticles } from "@/data/blogArticles";

const BlogPage = () => {
  usePageMeta({ title: "Blog · BrandId", description: "Mieux livrer une identité de marque pour les agences créatives.", robots: "index, follow" });

  const featured = blogArticles[0];
  const rest = blogArticles.slice(1);

  return (
    <div className="min-h-screen bg-page">
      <PublicNavbar />

      <PageHero title="Mieux livrer une identité de marque" lead="Branding, chartes et validation client, pour les agences, studios et freelances." />

      {/* Featured */}
      <section className="titan-container">
        <Link to={`/blog/${featured.slug}`} className="group relative overflow-hidden rounded-card h-[320px] md:h-[480px] flex items-end cursor-pointer block bg-night">
          <img src={featured.image} alt={featured.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="relative p-8 md:p-10 max-w-3xl">
            <div className="flex items-center gap-3 mb-3">
              <span className={`bg-white text-ink px-3 py-1 rounded-full text-label font-semibold uppercase tracking-[0.05em]`}>{featured.tag}</span>
              <span className="text-white/80 text-xs">{featured.readTime} de lecture</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-[-0.02em] leading-tight mb-4">{featured.title}</h2>
            <div className="text-xs flex items-center gap-2 text-white/85">
              <span className="font-semibold">{featured.author}</span>
              <span className="opacity-50">·</span>
              <span>{featured.date}</span>
            </div>
          </div>
        </Link>
      </section>

      {/* Articles grid */}
      <section className="titan-container mt-6">
        <div className="titan-card">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {rest.map((a) => (
              <Link key={a.slug} to={`/blog/${a.slug}`} className="group block">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden mb-4 bg-inset">
                  <img src={a.image} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" width={600} height={450} />
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-brand-ink font-semibold uppercase text-label tracking-[0.06em]">{a.tag}</span>
                  <span className="text-ink-faint text-xs">{a.readTime} de lecture</span>
                </div>
                <h3 className="text-base font-bold tracking-tight mb-2 group-hover:text-brand-ink transition-colors text-ink leading-snug">{a.title}</h3>
                <div className="text-xs flex items-center gap-2">
                  <span className="font-semibold text-ink">{a.author}</span>
                  <span className="text-ink-faint">·</span>
                  <span className="text-ink-soft">{a.date}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default BlogPage;
