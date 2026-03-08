import { useEffect } from "react";

interface PageMeta {
  title?: string;
  description?: string;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

const DEFAULT_TITLE = "BrandId · Brand Books pour les agences africaines";
const DEFAULT_DESCRIPTION =
  "Créez et partagez vos chartes graphiques en brand books web interactifs. Conçu pour les agences d'Afrique francophone.";

function setMetaTag(name: string, content: string, attribute = "name") {
  let el = document.querySelector(`meta[${attribute}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attribute, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function usePageMeta(meta: PageMeta = {}) {
  useEffect(() => {
    const title = meta.title
      ? `${meta.title} — BrandId`
      : DEFAULT_TITLE;
    document.title = title;

    setMetaTag("description", meta.description || DEFAULT_DESCRIPTION);
    setMetaTag("robots", meta.robots || "index, follow");

    // Open Graph
    setMetaTag("og:title", meta.ogTitle || title, "property");
    setMetaTag("og:description", meta.ogDescription || meta.description || DEFAULT_DESCRIPTION, "property");
    if (meta.ogImage) setMetaTag("og:image", meta.ogImage, "property");

    // Twitter
    setMetaTag("twitter:title", meta.ogTitle || title);
    setMetaTag("twitter:description", meta.ogDescription || meta.description || DEFAULT_DESCRIPTION);
    if (meta.ogImage) setMetaTag("twitter:image", meta.ogImage);

    return () => {
      // Reset to defaults on unmount
      document.title = DEFAULT_TITLE;
      setMetaTag("description", DEFAULT_DESCRIPTION);
      setMetaTag("robots", "index, follow");
    };
  }, [meta.title, meta.description, meta.robots, meta.ogTitle, meta.ogDescription, meta.ogImage]);
}
