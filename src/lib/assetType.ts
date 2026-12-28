/** Rangement des fichiers de marque. */
export const ASSET_TYPES = [
  { value: "logo", label: "Logo", tab: "Logos" },
  { value: "banner", label: "Visuel", tab: "Visuels" },
  { value: "guide", label: "Guide", tab: "Guides" },
  { value: "template", label: "Modèle", tab: "Modèles" },
] as const;

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Type proposé à l'envoi, d'après le nom et le format ; l'agence peut le changer ensuite. */
export function guessAssetType(fileName: string): string {
  const name = plain(fileName);
  const ext = name.split(".").pop();
  if (ext === "pdf") return "guide";
  if (ext === "svg" || /logo|monogramme|embleme|picto|favicon/.test(name)) return "logo";
  return "banner";
}

/** Un logo blanc disparaît sur un fond clair : on lui donne un fond sombre. */
export const isLightArtwork = (name: string) => /(^|[^a-z])(blanc|blanche|white|negatif|reverse)([^a-z]|$)/.test(plain(name));
