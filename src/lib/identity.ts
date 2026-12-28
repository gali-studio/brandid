import { INDUSTRIES } from "@/data/industries";
import { COUNTRIES } from "@/data/countries";

export interface BrandIdentity {
  name: string;
  description: string;
  sector: string;
  country: string;
  primary_color: string;
}

export function validateIdentity(v: BrandIdentity): string | null {
  if (!v.name) return "Donnez un nom à la marque.";
  if (!/^#[0-9A-Fa-f]{6}$/.test(v.primary_color)) return "La couleur doit être au format #1A1A18.";
  return null;
}

export const sectorLabel = (value?: string | null) => INDUSTRIES.find((i) => i.value === value)?.label ?? value ?? "";
export const countryLabel = (value?: string | null) => COUNTRIES.find((c) => c.value === value)?.label ?? value ?? "";
