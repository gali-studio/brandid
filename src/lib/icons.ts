import { unzipSync, zipSync, strToU8 } from "fflate";
import { MAX_UPLOAD_BYTES } from "@/lib/uploadRules";

export interface IconItem {
  id: string;
  name: string;
  url: string;
  path: string;
  svg?: string;
  /** « png » ou « webp » ; absent pour un SVG. */
  ext?: string;
  style?: string;
  weight?: string;
  corners?: string;
  category?: string;
}
export type IconTags = Pick<IconItem, "style" | "weight" | "corners" | "category">;
export interface IconGridSettings { size: number; margin: number; keys?: boolean; touch?: boolean }

export const TAG_OPTIONS = [
  { key: "style", label: "Style", values: ["Trait", "Plein"] },
  { key: "weight", label: "Épaisseur", values: ["Fin", "Normal", "Gras"] },
  { key: "corners", label: "Angles", values: ["Droits", "Arrondis"] },
] as const;

export const MAX_ICONS_PER_IMPORT = 200;
const TYPES: Record<string, string> = { svg: "image/svg+xml", png: "image/png", webp: "image/webp" };
export const iconExt = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
export const iconType = (name: string) => TYPES[iconExt(name)];
export const iconName = (file: string) => file.split("/").pop()!.replace(/\.[^.]+$/, "");

/** Décompresse un ZIP d'icônes : seuls les SVG, PNG et WebP sont gardés, taille et nombre bornés. */
export function readZip(data: Uint8Array): File[] {
  let total = 0;
  let count = 0;
  const entries = unzipSync(data, {
    filter: (f) => {
      if (f.name.startsWith("__MACOSX/") || iconName(f.name).startsWith(".") || !iconType(f.name)) return false;
      total += f.originalSize;
      count += 1;
      if (total > MAX_UPLOAD_BYTES || count > MAX_ICONS_PER_IMPORT) throw new Error("zip trop lourd");
      return true;
    },
  });
  return Object.entries(entries).map(([name, bytes]) => new File([bytes as BlobPart], name.split("/").pop()!, { type: iconType(name) }));
}

/** ZIP de la sélection ; deux icônes de même nom restent distinctes. */
export function makeZip(files: { name: string; ext: string; data: Uint8Array | string }[]): Uint8Array {
  const out: Record<string, Uint8Array> = {};
  for (const f of files) {
    const base = f.name.replace(/[\\/:*?"<>|]/g, "-");
    let key = `${base}.${f.ext}`;
    for (let i = 2; key in out; i++) key = `${base}-${i}.${f.ext}`;
    out[key] = typeof f.data === "string" ? strToU8(f.data) : f.data;
  }
  return zipSync(out);
}

export function filterIcons(icons: IconItem[], search: string, filters: IconTags): IconItem[] {
  const q = search.trim().toLowerCase();
  return icons.filter((i) =>
    (!q || i.name.toLowerCase().includes(q)) &&
    (Object.entries(filters) as [keyof IconTags, string][]).every(([k, v]) => !v || i[k] === v));
}
