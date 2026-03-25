import chartePdfImg from "@/assets/blog/charte-pdf-obsolete.jpg";
import brandBookVsCharteImg from "@/assets/blog/brand-book-vs-charte.jpg";
import marcheBrandingImg from "@/assets/blog/marche-branding-cote-divoire.jpg";
import brandBookJourneeImg from "@/assets/blog/brand-book-une-journee.jpg";
import validationClientImg from "@/assets/blog/validation-client.jpg";
import liveCdnImg from "@/assets/blog/live-cdn-links.jpg";

export interface BlogArticle {
  slug: string;
  title: string;
  description: string;
  tag: string;
  tagColor: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  publishedDate: string;
  relatedSlugs: string[];
}

export const blogArticles: BlogArticle[] = [
  {
    slug: "charte-pdf-obsolete",
    title: "Pourquoi votre charte graphique PDF est déjà obsolète",
    description: "Un PDF de 40 pages non à jour, des assets éparpillés dans trois Drive différents, un client qui utilise encore le logo version 2021. Ce scénario ne tient pas à un manque de rigueur — il tient au format lui-même.",
    tag: "BRANDING",
    tagColor: "bg-primary-container",
    author: "BrandId",
    date: "Mars 2026",
    readTime: "8 min",
    image: chartePdfImg,
    publishedDate: "2026-03-19",
    relatedSlugs: ["validation-client", "live-cdn-links"],
  },
  {
    slug: "validation-client",
    title: "Validation client : comment éviter les boucles d'emails",
    description: "3 allers-retours, des commentaires dans Word, un PDF annoté envoyé en photo depuis un smartphone. Le cycle de validation client est l'une des principales sources de friction pour les agences créatives.",
    tag: "COLLABORATION",
    tagColor: "bg-[#7C3AED]",
    author: "BrandId",
    date: "Fév 2026",
    readTime: "6 min",
    image: validationClientImg,
    publishedDate: "2026-02-10",
    relatedSlugs: ["charte-pdf-obsolete", "live-cdn-links"],
  },
  {
    slug: "live-cdn-links",
    title: "Live CDN Links : fini les « quelle version du logo ? »",
    description: "Un lien WeTransfer expiré, un Drive dont personne n'a les droits, un logo reconstruit depuis un vieux PDF. Ce problème de gestion d'assets, les agences le vivent chaque semaine.",
    tag: "ASSETS",
    tagColor: "bg-[#16A34A]",
    author: "BrandId",
    date: "Jan 2026",
    readTime: "5 min",
    image: liveCdnImg,
    publishedDate: "2026-01-15",
    relatedSlugs: ["charte-pdf-obsolete", "validation-client"],
  },
  {
    slug: "brand-book-vs-charte-graphique",
    title: "Brand book vs charte graphique : quelle différence ?",
    description: "Une charte graphique définit les règles visuelles. Un brand book les contextualise et les rend utilisables par tous. La distinction est stratégique.",
    tag: "STRATÉGIE",
    tagColor: "bg-primary",
    author: "BrandId",
    date: "Déc 2025",
    readTime: "10 min",
    image: brandBookVsCharteImg,
    publishedDate: "2025-12-08",
    relatedSlugs: ["charte-pdf-obsolete", "brand-book-une-journee"],
  },
  {
    slug: "marche-branding-cote-divoire-2026",
    title: "Le marché du branding en Côte d'Ivoire : état des lieux 2026",
    description: "Abidjan compte aujourd'hui plus de 200 agences de communication actives. Le marché grandit vite, les clients deviennent plus exigeants.",
    tag: "AFRIQUE",
    tagColor: "bg-[#D97706]",
    author: "BrandId",
    date: "Nov 2025",
    readTime: "7 min",
    image: marcheBrandingImg,
    publishedDate: "2025-11-10",
    relatedSlugs: ["brand-book-une-journee", "charte-pdf-obsolete"],
  },
  {
    slug: "brand-book-une-journee",
    title: "Livrer un brand book professionnel en moins d'une journée",
    description: "Avec les bons outils, passer d'un brief validé à un brand book livré ne prend plus deux semaines. Voici la méthode concrète.",
    tag: "PRODUCTIVITÉ",
    tagColor: "bg-[#DC2626]",
    author: "BrandId",
    date: "Oct 2025",
    readTime: "4 min",
    image: brandBookJourneeImg,
    publishedDate: "2025-10-20",
    relatedSlugs: ["charte-pdf-obsolete", "validation-client"],
  },
];

export const getArticleBySlug = (slug: string) => blogArticles.find(a => a.slug === slug);
export const getRelatedArticles = (slugs: string[]) => slugs.map(s => blogArticles.find(a => a.slug === s)).filter(Boolean) as BlogArticle[];
