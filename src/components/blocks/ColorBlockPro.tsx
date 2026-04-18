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
  colors: [
    { name: "Primary", hex: "#FF6600" },
    { name: "Foreground", hex: "#1B1A18" },
    { name: "Surface", hex: "#F7F6F4" },
  ],
  showTints: true,
  showDataviz: true,
};

function normalize(c: any): ColorBlockProContent {
  if (c?.colors) return { showTints: true, showDataviz: true, ...c };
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
    : "bg-destructive/10 text-destructive";
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${cls}`} title={`vs blanc: ${onLight} · vs noir: ${onDark}`}>
      {level} {best.toFixed(1)}
    </span>
  );
}

function CopyChip({ label, value, onCopy, copied }: { label: string; value: string; onCopy: () => void; copied: boolean }) {
  return (
    <button
      onClick={onCopy}
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-mono transition-colors ${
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
            <div key={id} className="rounded-[12px] bg-card p-3 space-y-2.5 group">
              {/* Swatch */}
              <div className="relative">
                <div
                  className="w-full rounded-[12px] ring-1 ring-foreground/10"
                  style={{ backgroundColor: c.hex, height: 80 }}
                />
                {canEdit && (
                  <button
                    onClick={() => removeColor(idx)}
                    className="absolute top-2 right-2 p-1 rounded-full bg-background/80 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-background"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              {/* Name */}
              {canEdit ? (
                <input
                  value={c.name}
                  onChange={(e) => updateColor(idx, { ...c, name: e.target.value })}
                  className="w-full bg-transparent text-[13px] font-semibold text-foreground outline-none border-b border-transparent focus:border-primary"
                />
              ) : (
                <p className="text-[13px] font-semibold text-foreground">{c.name}</p>
              )}
              {/* WCAG */}
              <div className="flex items-center justify-between gap-2">
                <WcagBadge hex={c.hex} />
                {canEdit && (
                  <input
                    type="color"
                    value={c.hex}
                    onChange={(e) => updateColor(idx, { ...c, hex: e.target.value.toUpperCase() })}
                    className="h-5 w-5 rounded cursor-pointer bg-transparent"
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
            className="rounded-[12px] ring-2 ring-dashed ring-muted-foreground/20 min-h-[180px] flex flex-col items-center justify-center gap-1 text-muted-foreground hover:ring-primary/30 hover:text-primary transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span className="text-[12px] font-medium">Ajouter une couleur</span>
          </button>
        )}
      </div>

      {/* Data Visualization palette */}
      {safe.showDataviz && (
        <div className="rounded-[12px] bg-card p-4 space-y-2">
          <div>
            <p className="text-[12px] font-bold text-foreground">Data Visualization</p>
            <p className="text-[11px] text-muted-foreground">8 couleurs distinctes accessibles en daltonisme.</p>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {DATAVIZ_PALETTE.map((hex) => (
              <button
                key={hex}
                onClick={() => handleCopy(`dv-${hex}`, hex, hex)}
                className="group/dv flex flex-col items-center gap-1"
              >
                <div className="h-10 w-full rounded-lg ring-1 ring-foreground/10 group-hover/dv:scale-105 transition-transform" style={{ backgroundColor: hex }} />
                <span className="font-mono text-[10px] text-muted-foreground">{hex}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color picker / contrast tester */}
      <div className="rounded-[12px] bg-card p-4 space-y-3">
        <div>
          <p className="text-[12px] font-bold text-foreground">Tester un contraste</p>
          <p className="text-[11px] text-muted-foreground">Saisissez un HEX pour vérifier sa lisibilité.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={pickerHex}
            onChange={(e) => setPickerHex(e.target.value.toUpperCase())}
            className="h-9 w-9 rounded-lg cursor-pointer bg-transparent"
          />
          <input
            value={pickerHex}
            onChange={(e) => setPickerHex(e.target.value.toUpperCase())}
            className="flex-1 rounded-lg bg-secondary px-3 py-1.5 text-[13px] font-mono text-foreground outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg p-3 bg-white text-center">
            <p className="text-[10px] uppercase font-semibold text-[#0A0909]/60 mb-1">vs Blanc</p>
            <p className="text-[18px] font-bold" style={{ color: pickerHex }}>{getContrastRatio(pickerHex, "#FFFFFF")}:1</p>
            <WcagBadge hex={pickerHex} />
          </div>
          <div className="rounded-lg p-3 bg-[#0A0909] text-center">
            <p className="text-[10px] uppercase font-semibold text-white/60 mb-1">vs Noir</p>
            <p className="text-[18px] font-bold" style={{ color: pickerHex }}>{getContrastRatio(pickerHex, "#0A0909")}:1</p>
            <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
              getWcagLevel(getContrastRatio(pickerHex, "#0A0909")) === "AAA" ? "bg-success/20 text-success" :
              getWcagLevel(getContrastRatio(pickerHex, "#0A0909")) === "AA" ? "bg-[hsl(var(--info)/0.2)] text-[hsl(var(--info))]" :
              "bg-destructive/20 text-destructive"
            }`}>
              {getWcagLevel(getContrastRatio(pickerHex, "#0A0909"))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorBlockPro;
