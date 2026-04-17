// Public sitemap.xml — lists all static landing pages + published blog articles
const ORIGIN = "https://brandid.online";

const STATIC_PATHS: Array<{ path: string; priority: number; changefreq: string }> = [
  { path: "/", priority: 1.0, changefreq: "weekly" },
  { path: "/fonctionnalites", priority: 0.9, changefreq: "monthly" },
  { path: "/pricing", priority: 0.9, changefreq: "monthly" },
  { path: "/templates", priority: 0.7, changefreq: "monthly" },
  { path: "/blog", priority: 0.8, changefreq: "weekly" },
  { path: "/documentation", priority: 0.6, changefreq: "monthly" },
  { path: "/changelog", priority: 0.5, changefreq: "weekly" },
  { path: "/roadmap", priority: 0.5, changefreq: "monthly" },
  { path: "/aide", priority: 0.5, changefreq: "monthly" },
  { path: "/cgu", priority: 0.3, changefreq: "yearly" },
  { path: "/confidentialite", priority: 0.3, changefreq: "yearly" },
  { path: "/mentions-legales", priority: 0.3, changefreq: "yearly" },
  { path: "/login", priority: 0.4, changefreq: "yearly" },
  { path: "/register", priority: 0.6, changefreq: "yearly" },
];

// Hardcoded list of published blog slugs (mirrors src/data/blogArticles.ts)
const BLOG_SLUGS = [
  "brand-book-une-journee",
  "brand-book-vs-charte",
  "charte-pdf-obsolete",
  "live-cdn-links",
  "marche-branding-ci",
  "validation-client",
];

Deno.serve(() => {
  const today = new Date().toISOString().split("T")[0];

  const urls: string[] = [];
  for (const item of STATIC_PATHS) {
    urls.push(
      `  <url><loc>${ORIGIN}${item.path}</loc><lastmod>${today}</lastmod><changefreq>${item.changefreq}</changefreq><priority>${item.priority.toFixed(1)}</priority></url>`
    );
  }
  for (const slug of BLOG_SLUGS) {
    urls.push(
      `  <url><loc>${ORIGIN}/blog/${slug}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
});
