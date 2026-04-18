import { useParams, Navigate, Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import BackToBlog from "@/components/blog/BackToBlog";
import ScrollToTop from "@/components/blog/ScrollToTop";
import { usePageMeta } from "@/hooks/usePageMeta";
import { getArticleBySlug, getRelatedArticles } from "@/data/blogArticles";

import ChartePdfObsolete from "@/components/blog/articles/ChartePdfObsolete";
import ValidationClient from "@/components/blog/articles/ValidationClient";
import LiveCdnLinks from "@/components/blog/articles/LiveCdnLinks";
import BrandBookVsCharte from "@/components/blog/articles/BrandBookVsCharte";
import MarcheBrandingCI from "@/components/blog/articles/MarcheBrandingCI";
import BrandBookUneJournee from "@/components/blog/articles/BrandBookUneJournee";

const articleComponents: Record<string, React.FC> = {
  "charte-pdf-obsolete": ChartePdfObsolete,
  "validation-client": ValidationClient,
  "live-cdn-links": LiveCdnLinks,
  "brand-book-vs-charte-graphique": BrandBookVsCharte,
  "marche-branding-cote-divoire-2026": MarcheBrandingCI,
  "brand-book-une-journee": BrandBookUneJournee,
};

const BlogArticlePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = slug ? getArticleBySlug(slug) : undefined;

  usePageMeta({
    title: article ? `${article.title} · BrandId` : "Article — BrandId",
    description: article?.description || "",
    robots: "index, follow",
  });

  if (!article || !slug) return <Navigate to="/blog" replace />;

  const ArticleContent = articleComponents[slug];
  if (!ArticleContent) return <Navigate to="/blog" replace />;

  const related = getRelatedArticles(article.relatedSlugs);

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* Hero */}
      <div className="bg-card pt-28 pb-10 md:pt-32 md:pb-12">
        <div className="max-w-[720px] mx-auto px-4 sm:px-6">
          <BackToBlog />
          <div className="flex items-center gap-3 mb-4">
            <span className={`${article.tagColor} text-white px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.05em]`}>
              {article.tag}
            </span>
            <span className="text-sm text-muted-foreground">⏱ {article.readTime} de lecture</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-[34px] font-bold tracking-[-0.03em] leading-[1.15] max-w-[620px] mb-4 text-foreground">
            {article.title}
          </h1>
          <p className="text-base text-muted-foreground max-w-[540px] leading-[1.75] mb-6">
            {article.description}
          </p>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-[11px] font-bold text-white">B</div>
            <span className="text-sm font-semibold text-foreground">BrandId</span>
            <span className="text-sm text-muted-foreground">· {article.date}</span>
          </div>
        </div>
      </div>

      {/* Image splash */}
      <div className="max-w-[720px] mx-auto px-4 sm:px-6 -mt-0 mb-8">
        <img
          src={article.image}
          alt={article.title}
          width={1200}
          height={675}
          className="w-full aspect-[16/9] object-cover rounded-xl mt-8"
          loading="eager"
        />
      </div>

      {/* Article body */}
      <div className="max-w-[720px] mx-auto px-4 sm:px-6 pb-12">
        <div className="prose-article">
          <ArticleContent />
        </div>

        {/* CTA */}
        <div className="bg-[hsl(var(--inverse-surface))] rounded-[14px] p-8 sm:p-10 text-center my-12">
          <h2 className="text-white text-xl sm:text-2xl font-bold mb-3">Créez votre premier brand book en ligne</h2>
          <p className="text-[hsl(0_0%_60%)] text-sm max-w-[360px] mx-auto mb-5">Gratuit · Sans carte bancaire · En moins d'une heure</p>
          <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-container text-white rounded-lg text-sm font-bold hover:opacity-90 transition-opacity">
            ✦ Commencer gratuitement →
          </Link>
          <p className="text-[hsl(0_0%_40%)] text-xs mt-3">120+ agences · 4,9/5</p>
        </div>

        {/* Author */}
        <div className="flex items-center gap-3 py-5 my-8 bg-surface-container-low rounded-xl px-5">
          <div className="w-11 h-11 rounded-full bg-primary-container flex items-center justify-center text-sm font-bold text-white shrink-0">B</div>
          <div>
            <div className="text-sm font-semibold text-foreground">BrandId</div>
            <div className="text-xs text-muted-foreground mt-0.5">La plateforme brand book pour agences · brandid.online</div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div>
            <h3 className="text-sm font-bold mb-4 text-foreground">Articles liés</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map(r => (
                <Link
                  key={r.slug}
                  to={`/blog/${r.slug}`}
                  className="block bg-card rounded-xl p-5 shadow-[0_12px_40px_rgba(28,27,27,0.04)] hover:shadow-[0_12px_40px_rgba(28,27,27,0.08)] transition-shadow"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-primary-container mb-2">{r.tag}</div>
                  <h4 className="text-sm font-semibold text-foreground mb-1 leading-snug">{r.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{r.description.slice(0, 80)}…</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default BlogArticlePage;
