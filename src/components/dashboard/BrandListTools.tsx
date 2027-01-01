import { LayoutGrid, List } from "lucide-react";
import { SORTS, type BrandLayout, type BrandSort, type ListPrefs } from "@/lib/brandList";
import { cn } from "@/lib/utils";

const LAYOUTS: { id: BrandLayout; label: string; icon: typeof List }[] = [
  { id: "liste", label: "Afficher en liste", icon: List },
  { id: "grille", label: "Afficher en grille", icon: LayoutGrid },
];

const BrandListTools = ({ prefs, onChange }: { prefs: ListPrefs; onChange: (next: ListPrefs) => void }) => (
  <div className="flex items-center gap-2">
    <select
      aria-label="Trier les marques"
      value={prefs.sort}
      onChange={(e) => onChange({ ...prefs, sort: e.target.value as BrandSort, reverse: false })}
      className="h-11 rounded-lg border border-line bg-white px-3 text-sm text-ink hover:border-line-strong md:h-10"
    >
      {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
    </select>
    <div className="flex rounded-lg border border-line bg-white p-0.5" role="group" aria-label="Présentation">
      {LAYOUTS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          aria-pressed={prefs.layout === id}
          onClick={() => onChange({ ...prefs, layout: id })}
          className={cn("flex h-11 w-11 items-center justify-center rounded-md md:h-[34px] md:w-9", prefs.layout === id ? "bg-inset text-ink" : "text-ink-faint hover:text-ink")}
        >
          <Icon size={16} aria-hidden />
        </button>
      ))}
    </div>
  </div>
);

export default BrandListTools;
