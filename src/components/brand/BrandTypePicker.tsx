import { AppWindow, Building2, Clapperboard, Factory, Landmark, PenTool, ShoppingCart, Store, type LucideIcon } from "lucide-react";
import { BRAND_TYPES, type BrandTypeId } from "@/data/brandModel";
import { cn } from "@/lib/utils";

const ICON: Record<BrandTypeId, LucideIcon> = {
  saas: AppWindow, studio: PenTool, commerce: Store, distribution: ShoppingCart, industrie: Factory, institution: Landmark, culture: Clapperboard, autre: Building2,
};

/** Type de marque : il adapte les chapitres et les sections du modèle. */
const BrandTypePicker = ({ value, onChange }: { value: BrandTypeId | null; onChange: (id: BrandTypeId) => void }) => (
  <div role="group" aria-label="Type de marque" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
    {BRAND_TYPES.map((t) => {
      const Icon = ICON[t.id];
      const on = value === t.id;
      return (
        <button
          key={t.id}
          type="button"
          aria-pressed={on}
          onClick={() => onChange(t.id)}
          className={cn("flex min-h-11 flex-col gap-2 rounded-xl border p-3 text-left transition-colors", on ? "border-ink bg-white ring-1 ring-ink" : "border-line bg-white hover:border-line-strong")}
        >
          <Icon className="h-5 w-5 text-ink" strokeWidth={1.75} aria-hidden />
          <span>
            <span className="block text-sm font-semibold text-ink">{t.name}</span>
            <span className="mt-0.5 block text-xs text-ink-soft">{t.examples}</span>
          </span>
        </button>
      );
    })}
  </div>
);

export default BrandTypePicker;
