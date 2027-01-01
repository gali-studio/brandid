import { filledPersonas } from "@/lib/persona";
/** Nom affiché de chaque type de bloc : jamais le nom technique à l'écran. */
export const BLOCK_LABELS: Record<string, string> = {
  text: "Texte",
  heading: "Titre",
  image: "Image",
  video: "Vidéo",
  audio: "Audio",
  file: "Fichier",
  code: "Code",
  color_swatch: "Couleurs",
  colors_pro: "Couleurs",
  tokens: "Tokens",
  dodont: "À faire / à éviter",
  component_card: "Composant",
  pattern_card: "Pattern",
  icon_library: "Icônes",
  elevation: "Élévation",
  accessibility: "Accessibilité",
  illustrations: "Illustrations",
  persona: "Persona",
  spacing: "Espacement",
  typography: "Typographie",
  link: "Lien",
  divider: "Séparateur",
};

/** Statuts de section, de chapitre et de marque, tels que l'historique les enregistre. */
const STATUS_LABELS: Record<string, string> = {
  pending: "À relire",
  in_review: "À relire",
  review: "À relire",
  approved: "Validée",
  rejected: "Modification demandée",
  needs_changes: "Modification demandée",
  nouveau: "Nouveau",
  beta: "Bêta",
  stable: "Stable",
  en_revision: "En révision",
  deprecie: "Déprécié",
  a_corriger: "À corriger",
  draft: "Brouillon",
  published: "Publié",
  archived: "Archivé",
};
export const statusLabel = (value: string) => STATUS_LABELS[value] ?? value;

/** Sujet d'une ligne d'historique : « bloc Texte » ou le titre de l'élément. */
export function changeSubject(entry: { entity_type?: string | null; entity_label: string | null }): string | null {
  if (!entry.entity_label) return null;
  return entry.entity_type === "block" ? `bloc ${BLOCK_LABELS[entry.entity_label] ?? "de contenu"}` : entry.entity_label;
}

/** Un bloc sans contenu saisi n'est jamais montré au client ni au lecteur. */
export function isBlockEmpty(block: { block_type: string; content: any }): boolean {
  const c = block.content ?? {};
  if (c.isExample) return true;
  switch (block.block_type) {
    case "divider":
      return false;
    case "text":
      return !String(c.html ?? "").replace(/<[^>]*>|&nbsp;/g, "").trim() && !/<img/i.test(c.html ?? "");
    case "heading":
      return !String(c.html ?? c.text ?? "").replace(/<[^>]*>|&nbsp;/g, "").trim();
    case "image":
    case "audio":
      return !c.url;
    case "file":
      return !c.url && !c.locked;
    case "video":
      return !c.url && !c.embedUrl && !c.youtubeId;
    case "color_swatch":
    case "colors_pro":
      return !(c.colors?.length > 0);
    case "typography":
      return !c.family && !c.images?.length;
    case "link":
      return !c.url;
    case "dodont":
      return !(c.do?.image_url || c.do?.description || c.dont?.image_url || c.dont?.description);
    case "icon_library":
      return !(c.icons?.length > 0) && !c.grid;
    case "illustrations":
      return !(c.items?.length > 0);
    case "persona":
      return filledPersonas(c).length === 0;
    default:
      return Object.keys(c).length === 0;
  }
}

/** Réunit les images qui se suivent ; tout autre bloc reste seul. */
export function groupImages<T extends { block_type: string }>(blocks: T[]): T[][] {
  const runs: T[][] = [];
  for (const block of blocks) {
    const last = runs[runs.length - 1];
    if (block.block_type === "image" && last?.[0].block_type === "image") last.push(block);
    else runs.push([block]);
  }
  return runs;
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
