import { useState, useMemo } from "react";
import { Copy, Check, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  hexToRgb, hexToHsl, getContrastRatio, getWcagLevel,
  generateTints, DATAVIZ_PALETTE,
} from "@/lib/color-utils";

export interface ProColor {
  name: string;
  hex: string;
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

function WcagBadge({ hex }: { hex: string }) {
  const onLight = getContrastRatio(hex, "#FFFFFF");
  const onDark = getContrastRatio(hex, "#0A0909");
  const best = Math.max(onLight, onDark);
  const level = getWcagLevel(best);
  const cls = level === "AAA"
    ? "bg-success/10 text-success"
    : level === "AA"
    ? "bg-[hsl(var(--info)/0.1)] text-[hsl(var(--info))]"
    : "bg-destructive/10 text-danger";
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold ${cls}`} title={`vs blanc: ${onLight} · vs noir: ${onDark}`}>
      {level} {best.toFixed(1)}
    </span>
  );
}

function CopyChip({ label, value, onCopy, copied }: { label: string; value: string; onCopy: () => void; copied: boolean }) {
  return (
    <button
      onClick={onCopy}
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-mono transition-colors ${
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
  const [pickerHex, setPickerHex] = useState("#FF6600");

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
              {/* WCAG */}
              <div className="flex items-center justify-between gap-2">
                <WcagBadge hex={c.hex} />
                {canEdit && (
                  <input
                    type="color"
                    value={c.hex}
                    onChange={(e) => updateColor(idx, { ...c, hex: e.target.value.toUpperCase() })}
                    aria-label={`Couleur ${c.name}`}
                    className="h-9 w-9 rounded cursor-pointer bg-transparent"
                  />
                )}
              </div>
              {/* Values */}
              <div className="flex flex-wrap gap-1">
                <CopyChip label="HEX" value={c.hex.toUpperCase()} copied={copiedKey === `${id}-hex`} onCopy={() => handleCopy(`${id}-hex`, c.hex, "HEX")} />
                <CopyChip label="RGB" value={rgbStr} copied={copiedKey === `${id}-rgb`} onCopy={() => handleCopy(`${id}-rgb`, `rgb(${rgbStr})`, "RGB")} />
                <CopyChip label="HSL" value={hslStr} copied={copiedKey === `${id}-hsl`} onCopy={() => handleCopy(`${id}-hsl`, `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, "HSL")} />
              </div>
              {/* Tints row */}
              {safe.showTints && (
                <div className="flex gap-0.5 pt-1">
                  {generateTints(c.hex).map((t) => (
                    <button
                      key={t.step}
                      title={`${c.name} ${t.step} · ${t.hex}`}
                      onClick={() => handleCopy(`${id}-tint-${t.step}`, t.hex, `${t.step}`)}
                      className="h-5 flex-1 first:rounded-l last:rounded-r ring-1 ring-foreground/5 hover:scale-y-125 transition-transform origin-center"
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
          <div className="rounded-lg p-3 bg-white text-center">
            <p className="text-label uppercase font-semibold text-ink-soft mb-1">vs Blanc</p>
            <p className="text-lg font-bold" style={{ color: pickerHex }}>{getContrastRatio(pickerHex, "#FFFFFF")}:1</p>
            <WcagBadge hex={pickerHex} />
          </div>
          <div className="rounded-lg p-3 bg-ink text-center">
            <p className="text-label uppercase font-semibold text-white/60 mb-1">vs Noir</p>
            <p className="text-lg font-bold" style={{ color: pickerHex }}>{getContrastRatio(pickerHex, "#0A0909")}:1</p>
            <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold ${
              getWcagLevel(getContrastRatio(pickerHex, "#0A0909")) === "AAA" ? "bg-success/20 text-success" :
              getWcagLevel(getContrastRatio(pickerHex, "#0A0909")) === "AA" ? "bg-[hsl(var(--info)/0.2)] text-[hsl(var(--info))]" :
              "bg-destructive/20 text-danger"
            }`}>
              {getWcagLevel(getContrastRatio(pickerHex, "#0A0909"))}
            </span>
          </div>
        </div>
      </div>}
    </div>
  );
};

export default ColorBlockPro;
