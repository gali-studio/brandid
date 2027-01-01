import { useState, useMemo, type CSSProperties } from "react";
import { Copy, Check, Plus, X, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import {
  hexToRgb, hexToHsl, getContrastRatio, getWcagLevel,
  generateTints, DATAVIZ_PALETTE,
} from "@/lib/color-utils";
import { parseHex, suggestColorName } from "@/lib/color-tools";
import ContrastFinder from "@/components/blocks/ContrastFinder";
import ColorEditor, { CodeInput } from "@/components/blocks/ColorEditor";
import { ContrastMatrix, VisionPreview } from "@/components/blocks/ColorPairs";

export interface ProColor {
  name: string;
  hex: string;
  /** Valeurs de la charte, saisies à la main. */
  cmyk?: string;
  pantone?: string;
}

export interface ColorBlockProContent {
  colors: ProColor[];
  showTints?: boolean;
  showDataviz?: boolean;
}

interface Props {
  content: ColorBlockProContent;
  canEdit: boolean;
  onChange: (next: ColorBlockProContent) => void;
}

const DEFAULT: ColorBlockProContent = {
  colors: [],
  showTints: true,
  showDataviz: false,
};

function normalize(c: any): ColorBlockProContent {
  if (c?.colors) return { showTints: true, showDataviz: false, ...c };
  return DEFAULT;
}

const LEVEL_STYLE = {
  AAA: "bg-success-soft text-success",
  AA: "bg-success-soft text-success",
  Fail: "bg-danger-soft text-danger",
} as const;

function LevelBadge({ ratio, prefix }: { ratio: number; prefix?: string }) {
  const level = getWcagLevel(ratio);
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold ${LEVEL_STYLE[level]}`}>
      {prefix} {level === "Fail" ? "Insuffisant" : level}
    </span>
  );
}

/** « Sur blanc » reste blanc en mode sombre, avec les teintes claires pour son texte et son badge. */
const ON_WHITE = {
  background: "#FFFFFF",
  "--ink-soft": "30 2% 33%",
  "--success": "144 68% 26%",
  "--warning": "36 100% 27%",
  "--destructive": "0 72% 42%",
} as CSSProperties;

/** La couleur de texte la plus lisible sur cette teinte, avec son niveau. */
function WcagBadge({ hex }: { hex: string }) {
  const white = getContrastRatio(hex, "#FFFFFF");
  const black = getContrastRatio(hex, "#0A0909");
  const best = Math.max(white, black);
  return <LevelBadge ratio={best} prefix={`Texte ${white >= black ? "blanc" : "noir"} ${best.toFixed(1).replace(".", ",")}:1 ·`} />;
}

function CopyChip({ label, value, onCopy, copied }: { label: string; value: string; onCopy: () => void; copied: boolean }) {
  return (
    <button
      onClick={onCopy}
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-mono transition-colors max-md:min-h-11 max-md:px-3 ${
        copied ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground hover:text-foreground"
      }`}
    >
      {copied ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
      <span className="font-semibold">{label}</span> {value}
    </button>
  );
}

const ColorBlockPro = ({ content, canEdit, onChange }: Props) => {
  const safe = useMemo(() => normalize(content), [content]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [pickerHex, setPickerHex] = useState("#FF5E1F");
  const [tuning, setTuning] = useState<number | null>(null);

  const handleCopy = async (key: string, value: string, label: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast.success(`${label} copié`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const updateColor = (idx: number, next: ProColor) => {
    onChange({ ...safe, colors: safe.colors.map((c, i) => (i === idx ? next : c)) });
  };
  const removeColor = (idx: number) => {
    setTuning(null);
    onChange({ ...safe, colors: safe.colors.filter((_, i) => i !== idx) });
  };
  const addColor = () => {
    onChange({ ...safe, colors: [...safe.colors, { name: `Couleur ${safe.colors.length + 1}`, hex: "#3B82F6" }] });
  };

  return (
    <div className="space-y-6">
      {/* Main palette grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {safe.colors.map((c, idx) => {
          const rgb = hexToRgb(c.hex);
          const hsl = hexToHsl(c.hex);
          const rgbStr = `${rgb.r}, ${rgb.g}, ${rgb.b}`;
          const hslStr = `${hsl.h}°, ${hsl.s}%, ${hsl.l}%`;
          const id = `${idx}-${c.hex}`;
          const isTuning = canEdit && tuning === idx;
          return (
            <div key={idx} className="rounded-xl bg-card p-3 space-y-2.5 group">
              {/* Swatch */}
              <div className="relative">
                <div
                  className="w-full rounded-xl ring-1 ring-foreground/10"
                  style={{ backgroundColor: c.hex, height: 80 }}
                />
                {canEdit && (
                  <button
                    onClick={() => removeColor(idx)}
                    aria-label={`Retirer ${c.name}`}
                    className="absolute top-2 right-2 p-1 rounded-full bg-background/80 backdrop-blur reveal text-danger hover:bg-background"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {/* Name */}
              {canEdit ? (
                <input
                  value={c.name}
                  aria-label={`Nom de la couleur ${idx + 1}`}
                  onChange={(e) => updateColor(idx, { ...c, name: e.target.value })}
                  className="w-full bg-transparent text-small font-semibold text-foreground outline-none border-b border-transparent focus:border-primary"
                />
              ) : (
                <p className="text-small font-semibold text-foreground">{c.name}</p>
              )}
              {canEdit && /^Couleur \d+$/.test(c.name) && (
                <button type="button" onClick={() => updateColor(idx, { ...c, name: suggestColorName(c.hex) })} className="min-h-11 text-left text-xs text-brand-ink underline underline-offset-2">
                  Nommer « {suggestColorName(c.hex)} »
                </button>
              )}
              {canEdit && <CodeInput label={`Code HEX de ${c.name}`} value={c.hex.toUpperCase()} parse={parseHex} onValid={(hex) => updateColor(idx, { ...c, hex })} />}
              {/* WCAG */}
              <div className="flex items-center justify-between gap-2">
                <WcagBadge hex={c.hex} />
                {canEdit && (
                  <input
                    type="color"
                    value={c.hex}
                    onChange={(e) => updateColor(idx, { ...c, hex: e.target.value.toUpperCase() })}
                    aria-label={`Couleur ${c.name}`}
                    className="h-11 w-11 rounded cursor-pointer bg-transparent"
                  />
                )}
              </div>
              {/* Values */}
              <div className="flex flex-wrap gap-1">
                <CopyChip label="HEX" value={c.hex.toUpperCase()} copied={copiedKey === `${id}-hex`} onCopy={() => handleCopy(`${id}-hex`, c.hex, "HEX")} />
                <CopyChip label="RGB" value={rgbStr} copied={copiedKey === `${id}-rgb`} onCopy={() => handleCopy(`${id}-rgb`, `rgb(${rgbStr})`, "RGB")} />
                <CopyChip label="HSL" value={hslStr} copied={copiedKey === `${id}-hsl`} onCopy={() => handleCopy(`${id}-hsl`, `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, "HSL")} />
                {c.cmyk && <CopyChip label="CMJN" value={c.cmyk} copied={copiedKey === `${id}-cmyk`} onCopy={() => handleCopy(`${id}-cmyk`, c.cmyk!, "CMJN")} />}
                {c.pantone && <CopyChip label="Pantone" value={c.pantone} copied={copiedKey === `${id}-pantone`} onCopy={() => handleCopy(`${id}-pantone`, c.pantone!, "Pantone")} />}
              </div>
              {canEdit && (
                <button type="button" aria-expanded={isTuning} onClick={() => setTuning(isTuning ? null : idx)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-xs font-semibold text-foreground">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden /> {isTuning ? "Fermer les réglages" : "Régler la couleur"}
                </button>
              )}
              {isTuning && <ColorEditor color={c} onChange={(next) => updateColor(idx, next)} onAdd={(next) => onChange({ ...safe, colors: [...safe.colors, next] })} />}
              {/* Tints row */}
              {safe.showTints && (
                <div className="flex gap-0.5 pt-1">
                  {generateTints(c.hex).map((t) => (
                    <button
                      key={t.step}
                      title={`${c.name} ${t.step} · ${t.hex}`}
                      aria-label={`Copier ${t.hex}, nuance ${t.step} de ${c.name}`}
                      onClick={() => handleCopy(`${id}-tint-${t.step}`, t.hex, `${t.step}`)}
                      className="h-5 flex-1 max-md:h-11 first:rounded-l last:rounded-r ring-1 ring-foreground/5 hover:scale-y-125 transition-transform origin-center"
                      style={{ backgroundColor: t.hex }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {canEdit && (
          <button
            onClick={addColor}
            className="rounded-xl ring-2 ring-dashed ring-muted-foreground/20 min-h-[180px] flex flex-col items-center justify-center gap-1 text-muted-foreground hover:ring-primary/30 hover:text-brand-ink transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span className="text-xs font-medium">Ajouter une couleur</span>
          </button>
        )}
      </div>

      {safe.colors.length >= 2 && <ContrastMatrix colors={safe.colors} />}
      {canEdit && safe.colors.length >= 2 && <VisionPreview colors={safe.colors} />}

      {/* Data Visualization palette */}
      {safe.showDataviz && (
        <div className="rounded-xl bg-card p-4 space-y-2">
          <div>
            <p className="text-xs font-bold text-foreground">Data Visualization</p>
            <p className="text-xs text-muted-foreground">8 couleurs distinctes accessibles en daltonisme.</p>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {DATAVIZ_PALETTE.map((hex) => (
              <button
                key={hex}
                onClick={() => handleCopy(`dv-${hex}`, hex, hex)}
                className="group/dv flex flex-col items-center gap-1"
              >
                <div className="h-10 w-full rounded-lg ring-1 ring-foreground/10 group-hover/dv:scale-105 transition-transform" style={{ backgroundColor: hex }} />
                <span className="font-mono text-xs text-muted-foreground">{hex}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Outil de travail : jamais montré au lecteur */}
      {canEdit && <div className="rounded-xl bg-card p-4 space-y-3">
        <div>
          <p className="text-xs font-bold text-foreground">Tester un contraste</p>
          <p className="text-xs text-muted-foreground">Saisissez un HEX pour vérifier sa lisibilité.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label="Couleur à tester"
            value={pickerHex}
            onChange={(e) => setPickerHex(e.target.value.toUpperCase())}
            className="h-11 w-11 shrink-0 rounded-lg cursor-pointer bg-transparent"
          />
          <input
            aria-label="Code de la couleur à tester"
            value={pickerHex}
            onChange={(e) => setPickerHex(e.target.value.toUpperCase())}
            className="min-w-0 flex-1 rounded-lg bg-secondary px-3 py-1.5 text-small font-mono text-foreground outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg p-3 text-center" style={ON_WHITE}>
            <p className="text-label uppercase font-semibold text-ink-soft mb-1">Sur blanc</p>
            <p className="text-lg font-bold" style={{ color: pickerHex }}>{getContrastRatio(pickerHex, "#FFFFFF")}:1</p>
            <LevelBadge ratio={getContrastRatio(pickerHex, "#FFFFFF")} />
          </div>
          <div className="rounded-lg p-3 bg-ink text-center">
            <p className="text-label uppercase font-semibold text-white/60 mb-1">Sur noir</p>
            <p className="text-lg font-bold" style={{ color: pickerHex }}>{getContrastRatio(pickerHex, "#0A0909")}:1</p>
            {/* Fond plein : la teinte douce du badge se perd sur le noir. */}
            <span className="inline-block rounded-md bg-white"><LevelBadge ratio={getContrastRatio(pickerHex, "#0A0909")} /></span>
          </div>
        </div>
        {parseHex(pickerHex) && (
          <ContrastFinder hex={parseHex(pickerHex)!} palette={safe.colors.map((c) => c.hex)} onCopy={(hex) => handleCopy(`contraste-${hex}`, hex, hex)} />
        )}
      </div>}
    </div>
  );
};

export default ColorBlockPro;
