export interface FontFile { url: string; name: string; weight: number; italic?: boolean; variable?: boolean }
export type FontLicense = "ofl" | "shareable" | "restricted";
export interface TypeStyle { id: string; name: string; text: string; size: number; weight: number; leading: number; tracking: number; color: string; bg: string }
export interface TypeImage { url: string; caption?: string }
export interface TypographyContent {
  family?: string;
  role?: string;
  sample?: string;
  url?: string;
  files?: FontFile[];
  license?: FontLicense;
  licenseUrl?: string;
  /** Graisses autorisées d'une police Google ; toutes si absent. */
  weights?: number[];
  styles?: TypeStyle[];
  pair?: string;
  images?: TypeImage[];
}

export const LICENSES: { id: FontLicense; label: string }[] = [
  { id: "ofl", label: "Libre (OFL) : partage autorisé" },
  { id: "shareable", label: "Payante : mon contrat autorise le partage" },
  { id: "restricted", label: "Payante : partage interdit ou incertain" },
];

export const WEIGHT_NAMES: Record<number, string> = {
  100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black",
};
export const GOOGLE_WEIGHTS = [400, 500, 600, 700];
export const FONT_EXTENSIONS = ["woff2", "woff", "ttf", "otf"];

export const fontExtension = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

/** Graisse et style lus dans le nom du fichier : « Figtree-SemiBoldItalic.woff2 » → 600, italique. */
export function readFontName(fileName: string): { weight: number; italic: boolean; variable: boolean; family: string } {
  const base = fileName.replace(/\.[^.]+$/, "");
  const flat = base.toLowerCase().replace(/[^a-z]/g, "");
  const found = Object.entries(WEIGHT_NAMES)
    .sort((a, b) => b[1].length - a[1].length)
    .find(([, n]) => flat.includes(n.toLowerCase()));
  return {
    weight: found ? Number(found[0]) : 400,
    italic: flat.includes("italic"),
    variable: /variable|wght/i.test(base),
    family: base.split(/[-_[]/)[0].replace(/([a-z])([A-Z])/g, "$1 $2").trim(),
  };
}

/** Une police payante sans droit de partage ne se télécharge pas depuis le brand book. */
export const canDownload = (c: TypographyContent) => c.license === "ofl" || c.license === "shareable";

export function availableWeights(c: TypographyContent): number[] {
  if (c.files?.length) {
    if (c.files.some((f) => f.variable)) return [100, 200, 300, 400, 500, 600, 700, 800, 900];
    return [...new Set(c.files.map((f) => f.weight))].sort((a, b) => a - b);
  }
  return c.weights?.length ? c.weights : GOOGLE_WEIGHTS;
}

/** Nom interne propre à ces fichiers : deux brand books ne se mélangent pas. */
export function fileFamily(files: FontFile[]): string {
  let h = 0;
  for (const ch of files.map((f) => f.url).join("|")) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return `bf-${(h >>> 0).toString(36)}`;
}

export function fontStack(c: TypographyContent): string | undefined {
  const clean = (n: string) => n.replace(/['"\\;]/g, "");
  if (c.files?.length) return `'${fileFamily(c.files)}', sans-serif`;
  return c.family ? `'${clean(c.family)}', sans-serif` : undefined;
}

const registered = new Set<string>();
export function registerFontFiles(files: FontFile[]) {
  if (typeof FontFace === "undefined") return;
  const family = fileFamily(files);
  if (registered.has(family)) return;
  registered.add(family);
  for (const f of files) {
    const face = new FontFace(family, `url("${encodeURI(decodeURI(f.url))}")`, {
      weight: f.variable ? "100 900" : String(f.weight),
      style: f.italic ? "italic" : "normal",
      display: "swap",
    });
    document.fonts.add(face);
    face.load().catch(() => registered.delete(family));
  }
}

export const newStyle = (index: number, weights: number[]): TypeStyle => {
  const presets = [
    { name: "Titre", size: 34, weight: 700, leading: 1.15, tracking: -2 },
    { name: "Sous-titre", size: 22, weight: 600, leading: 1.2, tracking: 0 },
    { name: "Corps", size: 15, weight: 400, leading: 1.45, tracking: 0 },
  ];
  const p = presets[index] ?? { ...presets[2], name: `Style ${index + 1}` };
  const weight = weights.reduce((best, w) => (Math.abs(w - p.weight) < Math.abs(best - p.weight) ? w : best), weights[0] ?? 400);
  return { ...p, weight, id: crypto.randomUUID(), text: "", color: "#1A1A18", bg: "#FFFFFF" };
};
