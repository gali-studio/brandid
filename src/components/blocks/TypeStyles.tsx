import { useId } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CodeInput } from "@/components/blocks/ColorEditor";
import { parseHex } from "@/lib/color-tools";
import { getContrastRatio } from "@/lib/color-utils";
import { newStyle, WEIGHT_NAMES, type TypeStyle } from "@/lib/typography";

const field = "min-h-11 w-full rounded-lg border border-line bg-background px-3 text-small text-foreground outline-none focus:border-primary";

function Slider({ label, value, shown, min, max, step, onChange }: { label: string; value: number; shown: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex justify-between text-xs text-muted-foreground"><span>{label}</span><span>{shown}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full accent-primary" />
    </div>
  );
}

interface Props {
  styles: TypeStyle[];
  weights: number[];
  fontFamily?: string;
  fallbackText: string;
  /** Texte d'essai du lecteur : affiché à la place, jamais enregistré. */
  trial?: string;
  canEdit: boolean;
  onChange: (next: TypeStyle[]) => void;
}

export default function TypeStyles({ styles, weights, fontFamily, fallbackText, trial, canEdit, onChange }: Props) {
  const update = (id: string, patch: Partial<TypeStyle>) => onChange(styles.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  return (
    <div className="space-y-4">
      {styles.map((s) => {
        const ratio = getContrastRatio(s.color, s.bg);
        return (
          <div key={s.id} className="space-y-3">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{s.name}</span> · {s.size} px · {s.weight} · interligne {String(s.leading).replace(".", ",")} · approche {s.tracking} %
            </p>
            <p
              className="whitespace-pre-wrap break-words rounded-xl border border-line p-4"
              style={{ fontFamily, fontSize: s.size, fontWeight: s.weight, lineHeight: s.leading, letterSpacing: `${s.tracking / 100}em`, color: s.color, background: s.bg }}
            >
              {trial || s.text || fallbackText}
            </p>
            {canEdit && (
              <div className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-2">
                <label className="text-xs text-muted-foreground">Nom du style<input value={s.name} onChange={(e) => update(s.id, { name: e.target.value })} className={field} /></label>
                <label className="text-xs text-muted-foreground">Graisse
                  <select value={s.weight} onChange={(e) => update(s.id, { weight: Number(e.target.value) })} className={field}>
                    {weights.map((w) => <option key={w} value={w}>{WEIGHT_NAMES[w] ?? ""} {w}</option>)}
                  </select>
                </label>
                <label className="text-xs text-muted-foreground sm:col-span-2">Texte ou paragraphe
                  <textarea value={s.text} rows={2} placeholder={fallbackText} onChange={(e) => update(s.id, { text: e.target.value })} className={`${field} py-2`} />
                </label>
                <Slider label="Taille" value={s.size} shown={`${s.size} px`} min={12} max={96} step={1} onChange={(size) => update(s.id, { size })} />
                <Slider label="Interligne" value={s.leading} shown={String(s.leading).replace(".", ",")} min={0.9} max={2} step={0.05} onChange={(leading) => update(s.id, { leading: Math.round(leading * 100) / 100 })} />
                <Slider label="Approche" value={s.tracking} shown={`${s.tracking} %`} min={-5} max={20} step={1} onChange={(tracking) => update(s.id, { tracking })} />
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-muted-foreground">Texte<CodeInput label={`Couleur du texte du style ${s.name}`} value={s.color} parse={parseHex} onValid={(color) => update(s.id, { color })} /></label>
                  <label className="text-xs text-muted-foreground">Fond<CodeInput label={`Couleur de fond du style ${s.name}`} value={s.bg} parse={parseHex} onValid={(bg) => update(s.id, { bg })} /></label>
                </div>
                <p className={`text-xs ${ratio >= 4.5 ? "text-success" : "text-danger"}`}>Contraste {ratio.toFixed(1).replace(".", ",")}:1, {ratio >= 4.5 ? "lisible" : "insuffisant pour un texte courant"}</p>
                <button type="button" onClick={() => onChange(styles.filter((x) => x.id !== s.id))} className="flex min-h-11 items-center justify-end gap-2 text-xs text-danger">
                  <Trash2 className="h-4 w-4" aria-hidden /> Retirer ce style
                </button>
              </div>
            )}
          </div>
        );
      })}
      {canEdit && (
        <button type="button" onClick={() => onChange([...styles, newStyle(styles.length, weights)])} className="action-link">
          <Plus className="h-4 w-4" aria-hidden /> Ajouter un style de texte
        </button>
      )}
    </div>
  );
}
