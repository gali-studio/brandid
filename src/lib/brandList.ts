/** Tri et présentation de la liste des marques, gardés sur l'appareil. */
export type BrandSort = "recentes" | "nom" | "avancement";
export type BrandLayout = "liste" | "grille";
export interface ListPrefs { sort: BrandSort; layout: BrandLayout }

export const SORTS: { id: BrandSort; label: string }[] = [
  { id: "recentes", label: "Dernière modification" },
  { id: "nom", label: "Nom" },
  { id: "avancement", label: "Avancement" },
];

const KEY = "brandid_liste_marques";
export function readPrefs(): ListPrefs {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return { sort: SORTS.find((s) => s.id === raw.sort)?.id ?? "recentes", layout: raw.layout === "grille" ? "grille" : "liste" };
  } catch {
    return { sort: "recentes", layout: "liste" };
  }
}
export function savePrefs(prefs: ListPrefs) {
  try { window.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* stockage indisponible */ }
}

type Progress = Record<string, { done: number; total: number }>;
export function sortBrands<T extends { id: string; name: string; updated_at: string }>(brands: T[], sort: BrandSort, progress: Progress): T[] {
  const ratio = (b: T) => { const p = progress[b.id]; return p?.total ? p.done / p.total : 0; };
  const byDate = (a: T, b: T) => b.updated_at.localeCompare(a.updated_at);
  return [...brands].sort(
    sort === "nom" ? (a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" })
      : sort === "avancement" ? (a, b) => ratio(b) - ratio(a) || byDate(a, b)
        : byDate,
  );
}
