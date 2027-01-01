import DOMPurify from "dompurify";

/**
 * Sanitize untrusted HTML strings before rendering via dangerouslySetInnerHTML.
 * Strips <script>, event handlers, javascript: URLs, etc.
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return "";
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "onfocus", "onblur"],
  });
}

/** SVG importé : liste blanche DOMPurify, et couleurs héritées du texte. */
export function sanitizeSvg(raw: string): string {
  const recolored = raw.replace(/\b(fill|stroke)="(?!none)[^"]*"/gi, '$1="currentColor"');
  return DOMPurify.sanitize(recolored, {
    USE_PROFILES: { svg: true, svgFilters: true },
    // <style> agirait sur toute la page ; les liens et images chargeraient du contenu externe.
    FORBID_TAGS: ["style", "a", "image", "foreignObject"],
    FORBID_ATTR: ["href", "xlink:href"],
  }).trim();
}
