import { useEffect, useId, useState } from "react";
import tinycolor from "tinycolor2";
import { getContrastRatio, hexToRgb } from "@/lib/color-utils";
import { approxCmyk, parseHex, parseRgb, readableVariant } from "@/lib/color-tools";
import type { ProColor } from "@/components/blocks/ColorBlockPro";

const FIELD = "w-full min-w-0 min-h-11 rounded-lg border border-line bg-background px-3 font-mono text-small text-foreground outline-none focus:border-primary";

/** Champ de code : se saisit librement, n'applique que les valeurs complètes. */
export function CodeInput({ label, value, parse, onValid }: { label: string; value: string; parse: (v: string) => string | null; onValid: (hex: string) => void }) {
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);
  useEffect(() => { if (!focused) setDraft(value); }, [value, focused]);
  return (
    <input
      aria-label={label}
      value={draft}
      spellCheck={false}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        const hex = parse(draft);
        if (hex && hex !== value) onValid(hex);
        setFocused(false);
        setDraft(value);
      }}
      onChange={(e) => {
        setDraft(e.target.value);
        // Un code court (#ABC) n'est appliqué qu'à la sortie du champ : il peut être le début d'un long.
        const hex = parse(e.target.value);
        if (hex && e.target.value.replace("#", "").trim().length !== 3) onValid(hex);
      }}
      onKeyUp={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      className={FIELD}
    />
  );
}

/* La piste native est masquée : le dégradé derrière le curseur montre ce qu'on va obtenir. */
const RANGE = "relative h-11 w-full appearance-none bg-transparent [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-foreground [&::-moz-range-thumb]:bg-background [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-foreground [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:border-solid [&::-moz-range-thumb]:border-solid";

function Slider({ label, max, value, track, onChange }: { label: string; max: number; value: number; track: string; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-xs text-muted-foreground">{label}</label>
      <div className="relative h-11">
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full border border-line" style={{ background: track }} aria-hidden />
        <input id={id} type="range" min={0} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className={RANGE} />
      </div>
    </div>
  );
}

interface Props {
  color: ProColor;
  onChange: (next: ProColor) => void;
  onAdd: (color: ProColor) => void;
}

export default function ColorEditor({ color, onChange, onAdd }: Props) {
  const fromHex = (hex: string) => {
    const { h, s, l } = tinycolor(hex).toHsl();
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  };
  // La teinte est gardée ici : un gris n'en a pas, le curseur sauterait au rouge.
  const [hsl, setHsl] = useState(() => fromHex(color.hex));
  const [emitted, setEmitted] = useState(color.hex);
  useEffect(() => {
    if (color.hex !== emitted) { setHsl(fromHex(color.hex)); setEmitted(color.hex); }
  }, [color.hex, emitted]);

  const slide = (patch: Partial<typeof hsl>) => {
    const next = { ...hsl, ...patch };
    const hex = tinycolor({ h: next.h, s: next.s / 100, l: next.l / 100 }).toHexString().toUpperCase();
    setHsl(next);
    setEmitted(hex);
    onChange({ ...color, hex });
  };
  const rgb = hexToRgb(color.hex);
  const at = (patch: Partial<typeof hsl>) => tinycolor({ h: patch.h ?? hsl.h, s: (patch.s ?? hsl.s) / 100, l: (patch.l ?? hsl.l) / 100 }).toHexString();

  return (
    <div className="space-y-3">
      <label className="block text-xs text-muted-foreground">
        RVB
        <CodeInput label={`RVB de ${color.name}`} value={`${rgb.r} ${rgb.g} ${rgb.b}`} parse={parseRgb} onValid={(hex) => onChange({ ...color, hex })} />
      </label>
      <label className="block text-xs text-muted-foreground">
        CMJN de la charte
        <input value={color.cmyk ?? ""} placeholder={`Indicatif : ${approxCmyk(color.hex)}`} onChange={(e) => onChange({ ...color, cmyk: e.target.value })} className={FIELD} />
      </label>
      <label className="block text-xs text-muted-foreground">
        Pantone (facultatif)
        <input value={color.pantone ?? ""} onChange={(e) => onChange({ ...color, pantone: e.target.value })} className={FIELD} />
      </label>

      <Slider label="Teinte" max={360} value={hsl.h} onChange={(h) => slide({ h })}
        track={`linear-gradient(90deg, ${[0, 60, 120, 180, 240, 300, 360].map((h) => at({ h })).join(", ")})`} />
      <Slider label="Saturation" max={100} value={hsl.s} onChange={(s) => slide({ s })}
        track={`linear-gradient(90deg, ${at({ s: 0 })}, ${at({ s: 100 })})`} />
      <Slider label="Luminosité" max={100} value={hsl.l} onChange={(l) => slide({ l })}
        track={`linear-gradient(90deg, #000000, ${at({ l: 50 })}, #FFFFFF)`} />

      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">Lisibilité comme couleur de texte</p>
        {[{ bg: "#FFFFFF", label: "blanc" }, { bg: "#1A1A18", label: "encre" }].map(({ bg, label }) => {
          const ratio = getContrastRatio(color.hex, bg);
          const variant = readableVariant(color.hex, bg);
          return (
            <div key={bg} className="space-y-1">
              <p className="rounded-lg border border-line px-3 py-2 text-small font-semibold" style={{ background: bg, color: color.hex }}>Texte sur {label}</p>
              <p className={`text-xs ${ratio >= 4.5 ? "text-success" : "text-danger"}`}>
                {ratio.toFixed(1).replace(".", ",")}:1, {ratio >= 4.5 ? "lisible" : "insuffisant (il faut 4,5:1)"}
              </p>
              {variant && (
                <button type="button" onClick={() => onAdd({ name: `${color.name} texte sur ${label}`, hex: variant })}
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-line px-2 text-left text-xs text-foreground">
                  <span className="h-7 w-7 shrink-0 rounded-md" style={{ background: variant }} aria-hidden />
                  Ajouter la variante {variant}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
