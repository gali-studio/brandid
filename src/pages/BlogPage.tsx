import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import PageHero from "@/components/public/PageHero";
import Footer from "@/components/shared/Footer";
import ScrollToTop from "@/components/blog/ScrollToTop";
import { usePageMeta } from "@/hooks/usePageMeta";
import { blogArticles } from "@/data/blogArticles";

const BlogPage = () => {
  usePageMeta({ title: "Blog · BrandID", description: "Mieux livrer une identité de marque pour les agences créatives.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-page">
      <PublicNavbar />

      <PageHero title="Mieux livrer une identité de marque" lead="Branding, chartes et validation client, pour les agences, studios et freelances." />

      <section className="titan-container">
        <ul className="cells">
          {blogArticles.map((a) => (
            <li key={a.slug} className="grid items-center gap-5 p-6 md:grid-cols-[1fr_240px] md:gap-10 md:p-8">
              <div>
                <p className="meta">{a.tag.charAt(0) + a.tag.slice(1).toLowerCase()} · {a.date} · {a.readTime} de lecture</p>
                <h2 className="mt-1 text-heading text-ink">{a.title}</h2>
                <p className="mt-2 line-clamp-2 max-w-2xl text-body text-ink-soft">{a.description}</p>
                <Link to={`/blog/${a.slug}`} className="action-link mt-3" aria-label={`Lire l'article : ${a.title}`}>
                  Lire l'article <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <img src={a.image} alt="" className="order-first aspect-[16/10] w-full rounded-xl bg-inset object-cover md:order-none" loading="lazy" width={600} height={375} />
            </li>
          ))}
        </ul>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default BlogPage;
