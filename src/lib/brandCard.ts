import { BRAND_TYPES, toBrandType, typeForSector } from "@/data/brandModel";
import { isLightArtwork } from "@/lib/assetType";

export interface CardLogo {
  url: string;
  /** Fond posé sous le logo ; aucun quand il se lit directement sur la couleur de la marque. */
  plate: "light" | "dark" | null;
}

interface LogoAsset {
  name: string;
  file_url: string | null;
  format: string;
}

const IMAGE = ["svg", "png", "webp", "jpg", "jpeg", "gif"];

/** Le logo de la couverture : la version blanche sur une couleur foncée, sinon une version lisible sur une plaque. */
export function pickLogo(assets: LogoAsset[], darkCover: boolean): CardLogo | null {
  const usable = assets.filter((a) => a.file_url && IMAGE.includes(a.format.toLowerCase()));
  // Le logo complet passe avant le monogramme.
  const ordered = [...usable].sort((a, b) => Number(/logo/i.test(b.name)) - Number(/logo/i.test(a.name)));
  const light = ordered.find((a) => isLightArtwork(a.name));
  if (darkCover && light) return { url: light.file_url!, plate: null };
  const plain = ordered.find((a) => !isLightArtwork(a.name));
  if (plain) return { url: plain.file_url!, plate: "light" };
  return light ? { url: light.file_url!, plate: "dark" } : null;
}

/** « Studio et agence · Complet » : le type et le modèle choisis à la création, sinon le type déduit du secteur. */
export function brandKind(created: { type?: unknown; template?: unknown } | undefined, sector: string | null): string {
  const id = toBrandType(typeof created?.type === "string" ? created.type : null) ?? typeForSector(sector ?? "");
  const type = id === "autre" ? null : BRAND_TYPES.find((t) => t.id === id)?.name;
  return [type, typeof created?.template === "string" ? `Modèle ${created.template}` : null].filter(Boolean).join(" · ");
}
