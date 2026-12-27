/** Un bloc sans contenu saisi n'est jamais montré au client ni au lecteur. */
export function isBlockEmpty(block: { block_type: string; content: any }): boolean {
  const c = block.content ?? {};
  switch (block.block_type) {
    case "divider":
      return false;
    case "text":
      return !String(c.html ?? "").replace(/<[^>]*>|&nbsp;/g, "").trim() && !/<img/i.test(c.html ?? "");
    case "heading":
      return !String(c.html ?? c.text ?? "").replace(/<[^>]*>|&nbsp;/g, "").trim();
    case "image":
    case "audio":
    case "file":
      return !c.url;
    case "video":
      return !c.url && !c.embedUrl && !c.youtubeId;
    case "color_swatch":
    case "colors_pro":
      return !(c.colors?.length > 0);
    case "typography":
      return !c.family;
    case "link":
      return !c.url;
    case "dodont":
      return !(c.do?.image_url || c.do?.description || c.dont?.image_url || c.dont?.description);
    case "icon_library":
      return !(c.icons?.length > 0);
    case "illustrations":
      return !(c.items?.length > 0);
    default:
      return Object.keys(c).length === 0;
  }
}

/** Adresse web sûre à ouvrir, ou null. */
export function safeUrl(input: string | undefined | null): string | null {
  const raw = (input ?? "").trim();
  if (!raw) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

/** Lecteur vidéo intégré : YouTube et Vimeo seulement. */
export function safeEmbedUrl(input: string | undefined | null): string | null {
  const url = safeUrl(input);
  if (!url) return null;
  const { hostname, pathname } = new URL(url);
  if (["www.youtube.com", "www.youtube-nocookie.com"].includes(hostname) && pathname.startsWith("/embed/")) return url;
  if (hostname === "player.vimeo.com" && pathname.startsWith("/video/")) return url;
  return null;
}
