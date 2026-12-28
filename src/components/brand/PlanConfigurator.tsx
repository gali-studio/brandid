import { useState } from "react";
import { ChevronDown, Plus, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import ChapterIcon from "@/components/viewer/ChapterIcon";
import { CHAPTERS, FAMILIES, type BrandTypeId } from "@/data/brandModel";
import { planSize, toggleChapter, toggleSection, type Plan } from "@/lib/brandModel";
import { cn } from "@/lib/utils";

interface Props {
  plan: Plan;
  type: BrandTypeId | null;
  onChange: (plan: Plan) => void;
}

/** Au-delà, un brand book se remplit rarement jusqu'au bout : on le dit, sans l'interdire. */
const MANY = 60;

/** Choix des chapitres et des sections avant la création, par famille. */
const PlanConfigurator = ({ plan, type, onChange }: Props) => {
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [custom, setCustom] = useState("");
  const own = Object.keys(plan).filter((t) => !CHAPTERS.some((c) => c.title === t));
  const { sections } = planSize(plan);
  // Un chapitre déjà coché reste toujours visible, même s'il vient d'un autre métier.
  const shown = CHAPTERS.filter((c) => all || !c.only || plan[c.title] || (type && c.only.includes(type)));
  const hidden = CHAPTERS.length - shown.length;

  const addOwn = (e: React.FormEvent) => {
    e.preventDefault();
    const title = custom.trim();
    if (!title || plan[title]) return;
    onChange({ ...plan, [title]: ["Introduction"] });
    setCustom("");
  };

  return (
    <div className="space-y-6">
      {FAMILIES.map((family) => (
        <section key={family.id} aria-labelledby={`famille-${family.id}`}>
          <h3 id={`famille-${family.id}`} className="mb-2 text-sm font-semibold text-ink">{family.label}</h3>
          <ul className="overflow-hidden rounded-xl border border-line">
            {shown.filter((c) => c.family === family.id).map((c) => {
              const chosen = plan[c.title];
              const expanded = open === c.title;
              const id = `chapitre-${CHAPTERS.indexOf(c)}`;
              return (
                <li key={c.title} className="border-b border-line last:border-b-0">
                  <div className="flex items-center gap-1 pr-1">
                    <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 pl-4">
                      <Checkbox checked={!!chosen} onCheckedChange={() => onChange(toggleChapter(plan, c.title, type))} aria-label={c.title} />
                      <ChapterIcon title={c.title} className={cn("h-4 w-4 shrink-0", chosen ? "text-ink" : "text-ink-faint")} />
                      <span className={cn("min-w-0 truncate text-sm", chosen ? "font-medium text-ink" : "text-ink-soft")}>{c.title}</span>
                    </label>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={id}
                      aria-label={`Sections de ${c.title} : ${chosen?.length ?? 0} sur ${c.sections.length}`}
                      onClick={() => setOpen(expanded ? null : c.title)}
                      className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-xs tabular-nums text-ink-soft hover:bg-inset hover:text-ink"
                    >
                      {chosen?.length ?? 0}/{c.sections.length}
                      <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} aria-hidden />
                    </button>
                  </div>
                  {expanded && (
                    <ul id={id} className="border-t border-line bg-inset py-1">
                      {c.sections.map((x) => (
                        <li key={x.title}>
                          <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 pl-4 pr-4 sm:pl-11">
                            <Checkbox className="mt-0.5" checked={!!chosen?.includes(x.title)} onCheckedChange={() => onChange(toggleSection(plan, c.title, x.title))} aria-label={x.title} />
                            <span>
                              <span className="block text-sm text-ink">{x.title}</span>
                              <span className="block text-xs text-ink-soft">{x.hint}</span>
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {(hidden > 0 || all) && (
        <button type="button" onClick={() => setAll((v) => !v)} className="action-link">
          {all ? "Masquer les chapitres des autres métiers" : `Voir ${hidden} chapitres d'autres métiers`}
        </button>
      )}

      <section aria-labelledby="chapitres-perso">
        <h3 id="chapitres-perso" className="mb-2 text-sm font-semibold text-ink">Vos propres chapitres</h3>
        {own.length > 0 && (
          <ul className="mb-2 flex flex-wrap gap-2">
            {own.map((t) => (
              <li key={t} className="flex items-center rounded-full border border-line bg-inset pl-4 text-sm text-ink">
                {t}
                <button type="button" aria-label={`Retirer ${t}`} onClick={() => { const next = { ...plan }; delete next[t]; onChange(next); }} className="flex h-11 w-11 items-center justify-center text-ink-soft hover:text-ink md:h-9 md:w-9"><X className="h-4 w-4" aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={addOwn} className="flex gap-2">
          <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={80} aria-label="Nom de votre chapitre" placeholder="Ex : Partenariats" className="h-11 min-w-0 flex-1 rounded-full border border-line bg-inset px-4 text-sm text-ink placeholder:text-ink-faint focus:border-line-strong focus:bg-white focus:outline-none" />
          <button type="submit" disabled={!custom.trim()} className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-white px-5 text-sm font-semibold text-ink hover:bg-inset disabled:opacity-50"><Plus className="h-4 w-4" aria-hidden /> Ajouter</button>
        </form>
      </section>

      {sections > MANY && (
        <p role="status" className="rounded-xl bg-warning-soft px-4 py-3 text-small text-ink">
          {sections} sections, c'est beaucoup à remplir. Gardez l'essentiel : vous pourrez en ajouter à tout moment. Une section vide n'est jamais montrée au client.
        </p>
      )}
    </div>
  );
};

export default PlanConfigurator;
