import { licenceState, type Licence } from "@/lib/licence";

/** Vues de la liste des marques : les mêmes dans le menu, l'adresse (?vue=) et le tableau. */
export type BrandView = "toutes" | "revue" | "publiees" | "renouveler" | "archives";

export const BRAND_VIEWS: { id: BrandView; label: string; empty: string }[] = [
  { id: "toutes", label: "Toutes les marques", empty: "Toutes vos marques sont archivées." },
  { id: "revue", label: "En revue client", empty: "Aucune revue en cours. Ouvrez une marque puis « Envoyer en revue »." },
  { id: "publiees", label: "Publiées", empty: "Aucune marque publiée pour l'instant." },
  { id: "renouveler", label: "À renouveler", empty: "Aucune licence à renouveler." },
  { id: "archives", label: "Archives", empty: "Aucune marque archivée." },
];

export const toView = (value: string | null): BrandView => BRAND_VIEWS.find((v) => v.id === value)?.id ?? "toutes";
export const viewPath = (view: BrandView) => (view === "toutes" ? "/dashboard" : `/dashboard?vue=${view}`);

export interface ViewContext {
  /** Marques dont au moins un lien de revue attend encore le client. */
  reviewing: Set<string>;
  licences: Record<string, Licence>;
}

export function inView(brand: { id: string; status: string }, view: BrandView, { reviewing, licences }: ViewContext): boolean {
  if (view === "archives") return brand.status === "archived";
  if (brand.status === "archived") return false;
  if (view === "revue") return reviewing.has(brand.id);
  if (view === "publiees") return brand.status === "published";
  if (view === "renouveler") return brand.status === "published" && (licenceState(licences[brand.id])?.state ?? "ok") !== "ok";
  return true;
}

export const viewCounts = (brands: { id: string; status: string }[], ctx: ViewContext) =>
  Object.fromEntries(BRAND_VIEWS.map((v) => [v.id, brands.filter((b) => inView(b, v.id, ctx)).length])) as Record<BrandView, number>;
