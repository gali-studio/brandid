/** Tri et présentation de la liste des marques, gardés sur l'appareil. */
export type BrandSort = "recentes" | "nom" | "avancement" | "statut" | "etape";
export type BrandLayout = "liste" | "grille";
export interface ListPrefs { sort: BrandSort; layout: BrandLayout; reverse?: boolean }

export const SORTS: { id: BrandSort; label: string }[] = [
  { id: "recentes", label: "Dernière modification" },
  { id: "nom", label: "Nom" },
  { id: "avancement", label: "Avancement" },
  { id: "statut", label: "Statut" },
  { id: "etape", label: "Prochaine étape" },
];

const KEY = "brandid_liste_marques";
export function readPrefs(): ListPrefs {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return { sort: SORTS.find((s) => s.id === raw.sort)?.id ?? "recentes", layout: raw.layout === "grille" ? "grille" : "liste", reverse: raw.reverse === true };
  } catch {
    return { sort: "recentes", layout: "liste" };
  }
}
export function savePrefs(prefs: ListPrefs) {
  try { window.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* stockage indisponible */ }
}

type Progress = Record<string, { done: number; total: number }>;
/** `text` donne le libellé affiché, pour trier par statut ou par prochaine étape. `reverse` inverse l'ordre. */
export function sortBrands<T extends { id: string; name: string; updated_at: string }>(brands: T[], sort: BrandSort, progress: Progress, reverse = false, text?: (b: T) => string): T[] {
  const ratio = (b: T) => { const p = progress[b.id]; return p?.total ? p.done / p.total : 0; };
  const byDate = (a: T, b: T) => b.updated_at.localeCompare(a.updated_at);
  const byText = (a: string, b: string) => a.localeCompare(b, "fr", { sensitivity: "base", numeric: true });
  const sorted = [...brands].sort(
    sort === "nom" ? (a, b) => byText(a.name, b.name)
      : sort === "avancement" ? (a, b) => ratio(b) - ratio(a) || byDate(a, b)
        : (sort === "statut" || sort === "etape") && text ? (a, b) => byText(text(a), text(b)) || byDate(a, b)
          : byDate,
  );
  return reverse ? sorted.reverse() : sorted;
}
