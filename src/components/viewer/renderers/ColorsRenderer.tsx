import { useState } from "react";
import { Copy, Check, Lock, Unlock, Type, Square, Image, Layout, ShieldCheck } from "lucide-react";

// --- Color conversion utils ---
function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return { r: parseInt(h.substring(0, 2), 16), g: parseInt(h.substring(2, 4), 16), b: parseInt(h.substring(4, 6), 16) };
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hexToCmjn(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const k = 1 - Math.max(rr, gg, bb);
  if (k === 1) return { c: 0, m: 0, j: 0, n: 100 };
  return {
    c: Math.round(((1 - rr - k) / (1 - k)) * 100),
    m: Math.round(((1 - gg - k) / (1 - k)) * 100),
    j: Math.round(((1 - bb - k) / (1 - k)) * 100),
    n: Math.round(k * 100),
  };
}

function relativeLuminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function wcagContrast(hex1: string, hex2: string) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// --- Types ---
interface ColorSwatch {
  name: string;
  hex: string;
  type?: string;
}

interface ColorsRendererProps {
  colors: ColorSwatch[];
}

type CopyFormat = "hex" | "rgb" | "hsl";
type VisualizerTab = "typography" | "button" | "illustration" | "background" | "contrast";

const VISUALIZER_TABS: { key: VisualizerTab; label: string; icon: React.ReactNode }[] = [
  { key: "typography", label: "Typo", icon: <Type className="h-3 w-3" /> },
  { key: "button", label: "Bouton", icon: <Square className="h-3 w-3" /> },
  { key: "illustration", label: "Illus.", icon: <Image className="h-3 w-3" /> },
  { key: "background", label: "Fond", icon: <Layout className="h-3 w-3" /> },
  { key: "contrast", label: "Contraste", icon: <ShieldCheck className="h-3 w-3" /> },
];

// --- Sub-components ---
function CopyBadge({ label, value, copied, onCopy }: { label: string; value: string; copied: boolean; onCopy: () => void }) {
  return (
    <button
      onClick={onCopy}
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
        copied ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground hover:text-foreground"
      }`}
    >
      {copied ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
      {label}: {value}
    </button>
  );
}

function Visualizer({ hex, tab }: { hex: string; tab: VisualizerTab }) {
  const rgb = hexToRgb(hex);
  const textOnColor = relativeLuminance(hex) > 0.5 ? "#0A0A0A" : "#FFFFFF";

  if (tab === "typography") {
    return (
      <div className="rounded-xl p-4 space-y-2" style={{ backgroundColor: hex, color: textOnColor }}>
        <p className="font-bold text-[28px] leading-tight tracking-[-0.02em]">Headline</p>
        <p className="text-[14px] leading-relaxed opacity-80">Corps de texte d'exemple pour tester la lisibilité sur cette couleur de fond.</p>
      </div>
    );
  }
  if (tab === "button") {
    return (
      <div className="flex gap-3 items-center p-4 rounded-xl bg-secondary">
        <button className="rounded-lg px-4 py-2 text-[12px] font-semibold border border-border" style={{ backgroundColor: "#fff", color: hex }}>
          Secondaire
        </button>
        <button className="rounded-lg px-4 py-2 text-[12px] font-semibold" style={{ backgroundColor: hex, color: textOnColor }}>
          Primaire
        </button>
      </div>
    );
  }
  if (tab === "illustration") {
    return (
      <div className="flex items-center justify-center p-4 rounded-xl bg-secondary">
        <svg width="120" height="80" viewBox="0 0 120 80">
          <circle cx="30" cy="40" r="20" fill={hex} opacity={0.8} />
          <rect x="60" y="20" width="40" height="40" rx="6" fill={hex} opacity={0.5} />
          <line x1="15" y1="70" x2="105" y2="70" stroke={hex} strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (tab === "background") {
    return (
      <div className="rounded-xl p-4" style={{ backgroundColor: hex }}>
        <div className="rounded-lg bg-white p-3 shadow-sm">
          <p className="text-[12px] font-semibold text-foreground">Card blanche</p>
          <p className="text-[10px] text-muted-foreground mt-1">Sur fond coloré</p>
        </div>
      </div>
    );
  }
  // contrast
  const whiteRatio = wcagContrast(hex, "#FFFFFF");
  const blackRatio = wcagContrast(hex, "#000000");
  const Badge = ({ label, ratio }: { label: string; ratio: number }) => {
    const pass = ratio >= (label === "AAA" ? 7 : 4.5);
    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${pass ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
        {label} {ratio.toFixed(1)}:1
      </span>
    );
  };
  return (
    <div className="rounded-xl p-4 bg-secondary space-y-2">
      <p className="text-[11px] font-semibold text-muted-foreground">Sur blanc (#FFF)</p>
      <div className="flex gap-2"><Badge label="AA" ratio={whiteRatio} /><Badge label="AAA" ratio={whiteRatio} /></div>
      <p className="text-[11px] font-semibold text-muted-foreground mt-2">Sur noir (#000)</p>
      <div className="flex gap-2"><Badge label="AA" ratio={blackRatio} /><Badge label="AAA" ratio={blackRatio} /></div>
    </div>
  );
}

// --- Main component ---
const ColorsRenderer = ({ colors }: ColorsRendererProps) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [locked, setLocked] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<Record<string, VisualizerTab>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const toggleLock = (id: string) => setLocked((p) => ({ ...p, [id]: !p[id] }));
  const toggleExpand = (id: string) => {
    setExpanded((prev) => (prev === id ? null : id));
    if (!activeTab[id]) setActiveTab((p) => ({ ...p, [id]: "typography" }));
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(colors.length, 5)}, 1fr)` }}>
        {colors.map((c) => {
          const id = c.hex + c.name;
          const rgb = hexToRgb(c.hex);
          const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
          const cmjn = hexToCmjn(c.hex);
          const isLocked = !!locked[id];
          const isExpanded = expanded === id;

          const rgbStr = `${rgb.r}, ${rgb.g}, ${rgb.b}`;
          const hslStr = `${hsl.h}°, ${hsl.s}%, ${hsl.l}%`;

          return (
            <div key={id} className="group">
              {/* Swatch */}
              <div
                className={`relative w-full rounded-[14px] border transition-transform cursor-pointer ${
                  isExpanded ? "ring-2 ring-primary" : "border-border"
                } ${isLocked ? "opacity-60" : "group-hover:scale-[1.03]"}`}
                style={{ backgroundColor: c.hex, height: 120, width: 120 }}
                onClick={() => toggleExpand(id)}
              >
                {/* Lock badge */}
                <button
                  onClick={(e) => { e.stopPropagation(); toggleLock(id); }}
                  className="absolute top-2 right-2 rounded-full p-1 transition-colors"
                  style={{ backgroundColor: isLocked ? `${c.hex}26` : "rgba(255,255,255,0.6)" }}
                >
                  {isLocked
                    ? <Lock className="h-3 w-3 text-foreground/60" />
                    : <Unlock className="h-3 w-3 text-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  }
                </button>
              </div>

              {/* Info */}
              <div className="mt-2 space-y-1">
                <p className="text-[12px] font-semibold text-foreground">{c.name}</p>
                {c.type && <p className="text-[10px] text-muted-foreground capitalize">{c.type}</p>}

                {/* Copy badges */}
                <div className="flex flex-wrap gap-1">
                  <CopyBadge label="HEX" value={c.hex.toUpperCase()} copied={copiedKey === `${id}-hex`} onCopy={() => handleCopy(`${id}-hex`, c.hex)} />
                  <CopyBadge label="RGB" value={rgbStr} copied={copiedKey === `${id}-rgb`} onCopy={() => handleCopy(`${id}-rgb`, rgbStr)} />
                  <CopyBadge label="HSL" value={hslStr} copied={copiedKey === `${id}-hsl`} onCopy={() => handleCopy(`${id}-hsl`, hslStr)} />
                </div>

                {/* CMJN small */}
                <p className="text-[9px] text-muted-foreground">CMJN: {cmjn.c}/{cmjn.m}/{cmjn.j}/{cmjn.n}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Expanded visualizer */}
      {expanded && (() => {
        const c = colors.find((col) => col.hex + col.name === expanded);
        if (!c) return null;
        const tab = activeTab[expanded] || "typography";
        return (
          <div className="rounded-xl border border-border bg-card p-4 space-y-3 animate-in fade-in-0 slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-md" style={{ backgroundColor: c.hex }} />
              <span className="text-[13px] font-semibold text-foreground">{c.name}</span>
              <span className="text-[11px] text-muted-foreground ml-auto">Visualiseurs</span>
            </div>
            {/* Tabs */}
            <div className="flex gap-1">
              {VISUALIZER_TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab((p) => ({ ...p, [expanded]: t.key }))}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    tab === t.key ? "bg-foreground text-background" : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
            <Visualizer hex={c.hex} tab={tab} />
          </div>
        );
      })()}
    </div>
  );
};

export default ColorsRenderer;
