import { useMemo, useState } from "react";
import { Pencil, Check, X, Copy } from "lucide-react";
import { getContrastRatio } from "@/lib/color-utils";
import { toast } from "sonner";

interface AccessibilityBlockProps {
  blockId: string;
  content: any;
  canEdit: boolean;
  onChange: (next: any) => void;
}

const DEFAULT_RULES = [
  "Contraste texte ≥ 4.5:1 (AA)",
  "Contraste grandes textes ≥ 3:1",
  "Focus visible sur tous les éléments interactifs",
  "Alt text sur toutes les images",
  "Navigation clavier disponible",
  "Pas d'information transmise uniquement par la couleur",
  "Taille de police minimale 16px pour le corps de texte",
];

export default function AccessibilityBlock({ content, canEdit, onChange }: AccessibilityBlockProps) {
  const fg = content.fg ?? "#111010";
  const bg = content.bg ?? "#EDEDEC";
  const sample = content.sample ?? "Texte exemple";
  const rules: string[] = content.rules ?? DEFAULT_RULES;
  const checked: boolean[] = content.checked ?? rules.map(() => false);
  const [editing, setEditing] = useState(false);

  const ratio = useMemo(() => {
    try { return getContrastRatio(fg, bg); } catch { return 0; }
  }, [fg, bg]);

  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3;
  const aaa = ratio >= 7;

  const update = (patch: any) => onChange({ ...content, fg, bg, sample, rules, checked, ...patch });

  const toggleCheck = (i: number) => {
    const next = [...checked];
    next[i] = !next[i];
    update({ checked: next });
  };

  const score = checked.filter(Boolean).length;
  const total = rules.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  const copyRatio = () => {
    navigator.clipboard.writeText(`${ratio.toFixed(2)}:1`);
    toast.success("Ratio copié");
  };

  return (
    <div className="space-y-6">
      {canEdit && (
        <div className="flex justify-end">
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary/80"
          >
            <Pencil className="h-3 w-3" />
            {editing ? "Terminer" : "Éditer"}
          </button>
        </div>
      )}

      {/* CONTRAST */}
      <section>
        <h4 className="mb-3 text-label font-semibold uppercase tracking-wider text-muted-foreground">Contraste</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pickers */}
          <div className="space-y-3 rounded-xl bg-secondary/50 p-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-foreground w-24">Texte</span>
              {canEdit && <input
                type="color"
                aria-label="Couleur : texte"
                value={fg}
                onChange={(e) => update({ fg: e.target.value })}
                className="h-9 w-12 rounded cursor-pointer bg-transparent"
              />}
              <input
                type="text"
                readOnly={!canEdit}
                aria-label="Code : texte"
                value={fg}
                onChange={(e) => update({ fg: e.target.value })}
                className="min-w-0 flex-1 rounded-md bg-background px-2 py-1.5 font-mono text-xs max-md:min-h-11"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-foreground w-24">Fond</span>
              {canEdit && <input
                type="color"
                aria-label="Couleur : fond"
                value={bg}
                onChange={(e) => update({ bg: e.target.value })}
                className="h-9 w-12 rounded cursor-pointer bg-transparent"
              />}
              <input
                type="text"
                readOnly={!canEdit}
                aria-label="Code : fond"
                value={bg}
                onChange={(e) => update({ bg: e.target.value })}
                className="min-w-0 flex-1 rounded-md bg-background px-2 py-1.5 font-mono text-xs max-md:min-h-11"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <div className="text-label uppercase tracking-wider text-muted-foreground">Ratio</div>
                <div className="text-2xl font-bold text-foreground tabular-nums">{ratio.toFixed(2)}:1</div>
              </div>
              <button
                onClick={copyRatio}
                className="flex items-center gap-1 rounded-full bg-background px-3 py-1.5 text-xs max-md:min-h-11 hover:bg-background/70"
              >
                <Copy className="h-3 w-3" /> Copier
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Badge ok={aaNormal} label="AA Normal" />
              <Badge ok={aaLarge} label="AA Large" />
              <Badge ok={aaa} label="AAA" />
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-xl p-6 flex flex-col justify-center" style={{ backgroundColor: bg }}>
            {canEdit && editing ? (
              <input
                value={sample}
                onChange={(e) => update({ sample: e.target.value })}
                className="bg-transparent border-none text-2xl font-semibold outline-none"
                style={{ color: fg }}
              />
            ) : (
              <div className="text-2xl font-semibold leading-tight" style={{ color: fg }}>{sample}</div>
            )}
            <div className="text-small mt-2" style={{ color: fg, opacity: 0.85 }}>
              Voix ambiguë d'un cœur qui préfère les jattes de kiwis.
            </div>
            <div className="text-xs mt-3" style={{ color: fg, opacity: 0.6 }}>
              Petit texte 11px · grand texte ≥ 18px ou 14px gras.
            </div>
          </div>
        </div>
      </section>

      {/* Le lecteur ne voit que les règles vérifiées : la liste en cours est un outil de l'agence. */}
      {!canEdit && score > 0 && (
        <section>
          <h4 className="mb-3 text-small font-semibold text-foreground">Règles vérifiées</h4>
          <ul className="space-y-2">
            {rules.map((rule, i) => checked[i] && (
              <li key={i} className="flex items-start gap-2 text-small text-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> {rule}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CHECKLIST */}
      {canEdit && <section>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-label font-semibold uppercase tracking-wider text-muted-foreground">Checklist accessibilité</h4>
          <div className="text-xs font-medium text-foreground tabular-nums">
            {score}/{total} validées
          </div>
        </div>

        {/* Progress */}
        <div className="h-2 rounded-full bg-secondary overflow-hidden mb-4">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <ul className="space-y-1.5">
          {rules.map((rule, i) => (
            <li key={i} className="flex items-start gap-3 group rounded-lg p-2 hover:bg-secondary/40 transition-colors">
              <button
                onClick={() => toggleCheck(i)}
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded transition-colors ${
                  checked[i] ? "bg-primary text-primary-foreground" : "bg-secondary"
                }`}
                aria-label={checked[i] ? "Décocher" : "Cocher"}
              >
                {checked[i] && <Check className="h-3 w-3" />}
              </button>
              {canEdit && editing ? (
                <input
                  value={rule}
                  onChange={(e) => {
                    const next = [...rules];
                    next[i] = e.target.value;
                    update({ rules: next });
                  }}
                  className="flex-1 bg-transparent border-none text-small outline-none text-foreground"
                />
              ) : (
                <span className={`flex-1 text-small leading-relaxed ${checked[i] ? "text-muted-foreground line-through" : "text-foreground"}`}>
                  {rule}
                </span>
              )}
              {canEdit && editing && (
                <button
                  onClick={() => {
                    const nextRules = rules.filter((_, idx) => idx !== i);
                    const nextChecked = checked.filter((_, idx) => idx !== i);
                    update({ rules: nextRules, checked: nextChecked });
                  }}
                  className="opacity-0 group-hover:opacity-100 text-danger hover:text-destructive/80 transition-opacity"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>

        {canEdit && editing && (
          <button
            onClick={() => update({ rules: [...rules, "Nouvelle règle"], checked: [...checked, false] })}
            className="mt-3 w-full rounded-lg ring-2 ring-dashed ring-muted-foreground/15 py-2 text-xs text-muted-foreground hover:ring-primary/30 hover:text-brand-ink transition-colors"
          >
            + Ajouter une règle
          </button>
        )}
      </section>}
    </div>
  );
}

function Badge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-label font-semibold uppercase tracking-wider ${
        ok ? "bg-success/15 text-success" : "bg-destructive/15 text-danger"
      }`}
    >
      {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
      {label}
    </span>
  );
}
