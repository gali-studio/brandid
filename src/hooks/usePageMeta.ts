import { useEffect } from "react";

interface PageMeta {
  title?: string;
  description?: string;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

const DEFAULT_TITLE = "BrandId · Votre brand book en un lien";
const DEFAULT_DESCRIPTION =
  "Créez le brand book de vos clients, faites-le valider et publiez-le avec un lien.";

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
      ? (meta.title.includes("BrandId") ? meta.title : `${meta.title} · BrandId`)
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
