import tinycolor from "tinycolor2";

export interface RGB { r: number; g: number; b: number }
export interface HSL { h: number; s: number; l: number }

export function hexToRgb(hex: string): RGB {
  const c = tinycolor(hex).toRgb();
  return { r: c.r, g: c.g, b: c.b };
}

export function hexToHsl(hex: string): HSL {
  const c = tinycolor(hex).toHsl();
  return { h: Math.round(c.h), s: Math.round(c.s * 100), l: Math.round(c.l * 100) };
}

export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return parseFloat(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export type WcagLevel = "AAA" | "AA" | "Fail";

export function getWcagLevel(ratio: number): WcagLevel {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  return "Fail";
}

/** Generate 9 tints (50, 100..900) using tinycolor lighten/darken. */
export function generateTints(hex: string): { step: number; hex: string }[] {
  const base = tinycolor(hex);
  const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  return steps.map((step) => {
    if (step === 500) return { step, hex: base.toHexString().toUpperCase() };
    if (step < 500) {
      const amount = ((500 - step) / 500) * 45; // up to 45% lighter
      return { step, hex: base.clone().lighten(amount).toHexString().toUpperCase() };
    }
    const amount = ((step - 500) / 400) * 35; // up to 35% darker
    return { step, hex: base.clone().darken(amount).toHexString().toUpperCase() };
  });
}

/** Default 8-color qualitative palette safe for color-blindness. */
export const DATAVIZ_PALETTE = [
  "#FF5E1F", "#3B82F6", "#10B981", "#F59E0B",
  "#8B5CF6", "#EC4899", "#06B6D4", "#EF4444",
];

/** Texte lisible sur une couleur de marque : blanc si le contraste le permet, encre sinon. */
export function readableOn(hex: string | null | undefined): string {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex ?? "")) return "#1A1A18";
  const white = getContrastRatio(hex!, "#FFFFFF");
  return white >= 4.5 || white >= getContrastRatio(hex!, "#1A1A18") ? "#FFFFFF" : "#1A1A18";
}

/** Couleur de marque utilisable en aplat, encre à défaut. */
export const safeBrandColor = (hex: string | null | undefined): string => (/^#[0-9A-Fa-f]{6}$/.test(hex ?? "") ? hex! : "#1A1A18");

export const CONTRAST_TARGETS = [
  { level: "AAA", ratio: 7, use: "tout texte" },
  { level: "AA", ratio: 4.5, use: "texte courant" },
  { level: "AA grands titres", ratio: 3, use: "24 px et plus" },
] as const;

/** Le meilleur texte à poser sur cette teinte : blanc, encre ou une couleur de la palette. */
export function bestText(background: string, palette: string[] = []): { hex: string; ratio: number } {
  return ["#FFFFFF", "#1A1A18", ...palette]
    .map((hex) => ({ hex: hex.toUpperCase(), ratio: getContrastRatio(hex, background) }))
    .reduce((best, x) => (x.ratio > best.ratio ? x : best));
}

/** La teinte la plus proche (foncée ou éclaircie) qui atteint le ratio sur ce fond ; null si aucune. */
export function shadeFor(hex: string, background: string, target: number): string | null {
  for (let amount = 0; amount <= 100; amount++) {
    for (const toward of ["#000000", "#FFFFFF"]) {
      const shade = tinycolor.mix(hex, toward, amount).toHexString().toUpperCase();
      if (getContrastRatio(shade, background) >= target) return shade;
    }
  }
  return null;
}
