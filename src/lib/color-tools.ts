import tinycolor from "tinycolor2";
import { getContrastRatio, hexToRgb } from "@/lib/color-utils";

/** « #1E3A8A », « 1e3a8a » ou « #abc » → « #1E3A8A » ; null si le code est incomplet. */
export function parseHex(input: string): string | null {
  const m = input.trim().replace(/^#/, "");
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(m)) return null;
  return "#" + (m.length === 3 ? [...m].map((c) => c + c).join("") : m).toUpperCase();
}

/** « 241 196 15 », « 241, 196, 15 » ou « rgb(241,196,15) » → HEX. */
export function parseRgb(input: string): string | null {
  const n = input.match(/\d+/g)?.map(Number);
  if (!n || n.length !== 3 || n.some((v) => v > 255)) return null;
  return tinycolor({ r: n[0], g: n[1], b: n[2] }).toHexString().toUpperCase();
}

/** CMJN calculé sans profil d'imprimeur : une indication, jamais la valeur de la charte. */
export function approxCmyk(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const k = 1 - Math.max(r, g, b) / 255;
  const part = (v: number) => (k === 1 ? 0 : Math.round(((1 - v / 255 - k) / (1 - k)) * 100));
  return `${part(r)} ${part(g)} ${part(b)} ${Math.round(k * 100)}`;
}

/** Noms proposés, choisis dans cette liste : aucune couleur n'est envoyée à un service externe. */
const NAMES: [string, string][] = [
  ["Noir", "#000000"], ["Encre", "#1A1A18"], ["Anthracite", "#303336"], ["Gris ardoise", "#5A6168"], ["Gris", "#8A8D90"],
  ["Gris clair", "#CDD1D5"], ["Gris perle", "#E6E8EA"], ["Blanc cassé", "#F4F5F6"], ["Blanc", "#FFFFFF"], ["Ivoire", "#FBF7EC"],
  ["Beige", "#E8D9BC"], ["Sable", "#D2B48C"], ["Brun", "#7B4B2A"], ["Chocolat", "#4A2C1D"], ["Terre cuite", "#C0603A"],
  ["Bordeaux", "#6D1A2D"], ["Rouge brique", "#9C2113"], ["Rouge", "#D62828"], ["Vermillon", "#EA4B1F"], ["Corail", "#FF7F66"],
  ["Orange", "#F77F00"], ["Orange brûlé", "#D35400"], ["Abricot", "#FFB27A"], ["Pêche", "#FFD6C4"], ["Ambre", "#F59E0B"],
  ["Jaune soleil", "#F1C40F"], ["Jaune citron", "#FFF04D"], ["Jaune pâle", "#FEF9C3"], ["Ocre", "#B8860B"], ["Olive", "#6B7A1F"],
  ["Vert anis", "#A8D82C"], ["Vert prairie", "#27AE60"], ["Vert forêt", "#166534"], ["Vert sapin", "#014B43"], ["Vert menthe", "#DCFCE7"],
  ["Émeraude", "#099078"], ["Turquoise", "#1ABCB0"], ["Cyan", "#06B6D4"], ["Bleu ciel", "#8EC9F0"], ["Bleu très pâle", "#EFF6FF"],
  ["Bleu azur", "#3B82F6"], ["Bleu roi", "#2347C5"], ["Bleu profond", "#1E3A8A"], ["Bleu nuit", "#172554"], ["Indigo", "#4B3FBF"],
  ["Violet", "#7C3AED"], ["Prune", "#5B2A5E"], ["Lavande", "#C4B5FD"], ["Magenta", "#D6247A"], ["Rose", "#EC4899"],
  ["Rose poudré", "#FFD6D1"],
];

export function suggestColorName(hex: string): string {
  const a = hexToRgb(hex);
  const distance = (h: string) => {
    const b = hexToRgb(h);
    const mean = (a.r + b.r) / 2;
    return (2 + mean / 256) * (a.r - b.r) ** 2 + 4 * (a.g - b.g) ** 2 + (2 + (255 - mean) / 256) * (a.b - b.b) ** 2;
  };
  return NAMES.reduce((best, n) => (distance(n[1]) < distance(best[1]) ? n : best))[0];
}

/** La variante la plus proche qui se lit sur ce fond : même teinte, plus foncée ou plus claire. */
export function readableVariant(fg: string, bg: string, target = 4.5): string | null {
  if (getContrastRatio(fg, bg) >= target) return null;
  const { h, s, l } = tinycolor(fg).toHsl();
  for (let step = 1; step <= 100; step++) {
    for (const next of [l - step / 100, l + step / 100]) {
      if (next < 0 || next > 1) continue;
      const hex = tinycolor({ h, s, l: next }).toHexString().toUpperCase();
      if (getContrastRatio(hex, bg) >= target) return hex;
    }
  }
  return null;
}

export type Vision = "deuteranopia" | "protanopia" | "tritanopia";

export const VISIONS: { id: Vision; label: string }[] = [
  { id: "deuteranopia", label: "Rouge-vert (deutéranopie)" },
  { id: "protanopia", label: "Rouge (protanopie)" },
  { id: "tritanopia", label: "Bleu-jaune (tritanopie)" },
];

/** Matrices de Machado et al. (2009), sévérité totale, appliquées en RVB linéaire. */
const MATRICES: Record<Vision, number[][]> = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};

export function simulateVision(hex: string, vision: Vision): string {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  const [x, y, z] = MATRICES[vision].map((row) => {
    const v = Math.min(1, Math.max(0, row.reduce((sum, k, i) => sum + k * linear[i], 0)));
    return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  });
  return tinycolor({ r: x, g: y, b: z }).toHexString().toUpperCase();
}
