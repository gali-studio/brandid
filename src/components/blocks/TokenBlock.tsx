import { useState, useMemo } from "react";
import { Copy, Check, Plus, Pencil, Download, X } from "lucide-react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────
export type TokenLayer = "reference" | "semantic" | "component";

export interface Token {
  name: string;        // ex: color.orange.500 or button.background.default
  value: string;       // hex (#FF6600) OR reference like {color.orange.500}
}

export interface TokenContent {
  layers: {
    reference: Token[];
    semantic: Token[];
    component: Token[];
  };
}

interface TokenBlockProps {
  content: TokenContent;
  canEdit: boolean;
  onChange: (next: TokenContent) => void;
}

const DEFAULT_CONTENT: TokenContent = {
  layers: {
    reference: [
      { name: "color.orange.500", value: "#FF6600" },
      { name: "color.gray.50", value: "#F7F6F4" },
      { name: "color.gray.900", value: "#0A0909" },
    ],
    semantic: [
      { name: "color.text.primary", value: "{color.gray.900}" },
      { name: "color.action.primary", value: "{color.orange.500}" },
    ],
    component: [
      { name: "button.background.default", value: "{color.action.primary}" },
    ],
  },
};

const LAYER_LABELS: Record<TokenLayer, string> = {
  reference: "Reference",
  semantic: "Semantic",
  component: "Component",
};

const LAYER_DESC: Record<TokenLayer, string> = {
  reference: "Valeurs brutes (hex). La source de vérité.",
  semantic: "Rôles UI qui pointent vers les references.",
  component: "Tokens d'usage spécifique par composant.",
};

// ─── Helpers ──────────────────────────────────────────────────
function normalizeContent(c: any): TokenContent {
  if (c?.layers?.reference) return c as TokenContent;
  return DEFAULT_CONTENT;
}

/** Resolve a token reference like {color.orange.500} → hex */
function resolveValue(value: string, all: TokenContent): string | null {
  if (!value.startsWith("{")) return value;
  const refName = value.replace(/[{}]/g, "").trim();
  const search = [...all.layers.reference, ...all.layers.semantic, ...all.layers.component];
  const found = search.find((t) => t.name === refName);
  if (!found) return null;
  return resolveValue(found.value, all);
}

function cssVar(name: string) {
  return `var(--${name.replace(/\./g, "-")})`;
}

function exportCSS(content: TokenContent): string {
  const lines = [":root {"];
  const all = [...content.layers.reference, ...content.layers.semantic, ...content.layers.component];
  for (const t of all) {
    const v = t.value.startsWith("{")
      ? `var(--${t.value.replace(/[{}]/g, "").replace(/\./g, "-")})`
      : t.value;
    lines.push(`  --${t.name.replace(/\./g, "-")}: ${v};`);
  }
  lines.push("}");
  return lines.join("\n");
}

function exportSCSS(content: TokenContent): string {
  const all = [...content.layers.reference, ...content.layers.semantic, ...content.layers.component];
  return all.map((t) => {
    const v = t.value.startsWith("{")
      ? `$${t.value.replace(/[{}]/g, "").replace(/\./g, "-")}`
      : t.value;
    return `$${t.name.replace(/\./g, "-")}: ${v};`;
  }).join("\n");
}

function exportJSON(content: TokenContent): string {
  // nested by dots for the reference layer; flat objects for semantic/component
  const root: any = {};
  for (const t of content.layers.reference) {
    const path = t.name.split(".");
    let cur = root;
    for (let i = 0; i < path.length - 1; i++) {
      cur[path[i]] = cur[path[i]] || {};
      cur = cur[path[i]];
    }
    cur[path[path.length - 1]] = { value: t.value, $type: "color" };
  }
  return JSON.stringify({ ...root, semantic: content.layers.semantic, component: content.layers.component }, null, 2);
}

function downloadFile(filename: string, mime: string, body: string) {
  const blob = new Blob([body], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Component ────────────────────────────────────────────────
const TokenBlock = ({ content, canEdit, onChange }: TokenBlockProps) => {
  const safe = useMemo(() => normalizeContent(content), [content]);
  const [tab, setTab] = useState<TokenLayer>("reference");
  const [exportOpen, setExportOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ layer: TokenLayer; idx: number } | null>(null);

  const list = safe.layers[tab];

  const handleCopy = async (name: string) => {
    await navigator.clipboard.writeText(cssVar(name));
    setCopiedKey(name);
    toast.success(`Copié : ${cssVar(name)}`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const updateToken = (layer: TokenLayer, idx: number, next: Token) => {
    const layers = { ...safe.layers, [layer]: safe.layers[layer].map((t, i) => (i === idx ? next : t)) };
    onChange({ layers });
  };

  const addToken = (layer: TokenLayer) => {
    const next: Token = layer === "reference"
      ? { name: `color.new.${safe.layers.reference.length + 1}`, value: "#FF6600" }
      : { name: `${layer}.new.${safe.layers[layer].length + 1}`, value: "{color.orange.500}" };
    onChange({ layers: { ...safe.layers, [layer]: [...safe.layers[layer], next] } });
    setEditing({ layer, idx: safe.layers[layer].length });
  };

  const removeToken = (layer: TokenLayer, idx: number) => {
    onChange({ layers: { ...safe.layers, [layer]: safe.layers[layer].filter((_, i) => i !== idx) } });
  };

  const handleExport = (format: "css" | "json" | "scss") => {
    setExportOpen(false);
    if (format === "css") downloadFile("tokens.css", "text/css", exportCSS(safe));
    if (format === "scss") downloadFile("tokens.scss", "text/x-scss", exportSCSS(safe));
    if (format === "json") downloadFile("tokens.json", "application/json", exportJSON(safe));
    toast.success(`Export ${format.toUpperCase()} téléchargé`);
  };

  return (
    <div className="rounded-[12px] bg-card p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[13px] font-bold text-foreground">Design Tokens</p>
          <p className="text-[11px] text-muted-foreground">{LAYER_DESC[tab]}</p>
        </div>
        <div className="relative">
          <button
            onClick={() => setExportOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-foreground text-background px-3 py-1.5 text-[12px] font-semibold hover:opacity-90 transition-opacity"
          >
            <Download className="h-3.5 w-3.5" /> Exporter
          </button>
          {exportOpen && (
            <div className="absolute top-full right-0 mt-1.5 z-50 min-w-[160px] rounded-lg bg-card shadow-[0_12px_40px_rgba(28,27,27,0.12)] py-1">
              {(["css", "json", "scss"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => handleExport(f)}
                  className="w-full px-3 py-1.5 text-left text-[12px] text-foreground hover:bg-secondary transition-colors"
                >
                  {f === "css" ? "CSS Variables" : f === "scss" ? "SCSS" : "JSON"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-secondary">
        {(Object.keys(LAYER_LABELS) as TokenLayer[]).map((l) => (
          <button
            key={l}
            onClick={() => setTab(l)}
            className={`flex-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
              tab === l ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {LAYER_LABELS[l]} <span className="opacity-60">({safe.layers[l].length})</span>
          </button>
        ))}
      </div>

      {/* Token table */}
      <div className="space-y-1">
        {list.map((token, idx) => {
          const resolved = resolveValue(token.value, safe);
          const isEditing = editing?.layer === tab && editing.idx === idx;
          return (
            <div
              key={`${tab}-${idx}`}
              className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-secondary/60 transition-colors"
            >
              {/* Swatch */}
              <div
                className="h-4 w-4 rounded shrink-0 ring-1 ring-foreground/10"
                style={{ backgroundColor: resolved || "transparent" }}
              />
              {/* Name + value */}
              {isEditing && canEdit ? (
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <input
                    autoFocus
                    value={token.name}
                    onChange={(e) => updateToken(tab, idx, { ...token, name: e.target.value })}
                    onBlur={() => setEditing(null)}
                    onKeyDown={(e) => e.key === "Enter" && setEditing(null)}
                    className="rounded bg-background px-2 py-1 text-[11px] font-mono text-foreground outline-none ring-1 ring-primary"
                  />
                  <input
                    value={token.value}
                    onChange={(e) => updateToken(tab, idx, { ...token, value: e.target.value })}
                    onBlur={() => setEditing(null)}
                    onKeyDown={(e) => e.key === "Enter" && setEditing(null)}
                    className="rounded bg-background px-2 py-1 text-[11px] font-mono text-foreground outline-none ring-1 ring-primary"
                  />
                </div>
              ) : (
                <>
                  <span className="font-mono text-[11px] text-[hsl(var(--muted-foreground))] flex-1 truncate">
                    {token.name}
                  </span>
                  <span className="font-mono text-[11px] text-foreground/80 truncate min-w-[120px] text-right">
                    {token.value}
                    {resolved && token.value.startsWith("{") && (
                      <span className="ml-1 text-muted-foreground/60">→ {resolved}</span>
                    )}
                  </span>
                </>
              )}
              {/* Actions */}
              <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleCopy(token.name)}
                  title="Copier var()"
                  className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-background"
                >
                  {copiedKey === token.name ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                </button>
                {canEdit && (
                  <>
                    <button
                      onClick={() => setEditing(isEditing ? null : { layer: tab, idx })}
                      title="Éditer"
                      className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-background"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => removeToken(tab, idx)}
                      title="Supprimer"
                      className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-background"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {list.length === 0 && (
          <p className="text-[12px] text-muted-foreground italic px-2 py-3 text-center">
            Aucun token dans cette couche.
          </p>
        )}
      </div>

      {/* Add */}
      {canEdit && (
        <button
          onClick={() => addToken(tab)}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg ring-2 ring-dashed ring-muted-foreground/15 py-1.5 text-[12px] text-muted-foreground hover:ring-primary/30 hover:text-primary transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Ajouter un token {LAYER_LABELS[tab].toLowerCase()}
        </button>
      )}
    </div>
  );
};

export default TokenBlock;
