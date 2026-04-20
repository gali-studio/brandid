import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, X, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeHtml } from "@/lib/sanitize";

type PatternCategory =
  | "Navigation" | "Forms" | "Feedback" | "Content" | "E-commerce" | "Data" | "Onboarding";

const CATEGORIES: PatternCategory[] = [
  "Navigation", "Forms", "Feedback", "Content", "E-commerce", "Data", "Onboarding",
];

interface PatternCardContent {
  name?: string;
  category?: PatternCategory;
  description?: string;
  thumbnail?: string;        // image url
  previewHtml?: string;      // optional inline HTML
  components?: string[];     // names of components used
  details?: string;          // long description shown when expanded
  code?: string;
}

interface Props {
  blockId: string;
  content: PatternCardContent;
  canEdit: boolean;
  onChange: (next: PatternCardContent) => void;
}

const PatternCardBlock = ({ content, canEdit, onChange }: Props) => {
  const c = content || {};
  const [expanded, setExpanded] = useState(false);
  const [componentInput, setComponentInput] = useState("");

  const update = (patch: Partial<PatternCardContent>) => onChange({ ...c, ...patch });

  const addComponent = () => {
    const v = componentInput.trim();
    if (!v) return;
    update({ components: [...(c.components ?? []), v] });
    setComponentInput("");
  };

  const removeComponent = (idx: number) => {
    update({ components: (c.components ?? []).filter((_, i) => i !== idx) });
  };

  const scrollToComponent = (name: string) => {
    // Best-effort: scroll to a heading or component card with the same name
    const target = Array.from(document.querySelectorAll("h3, h2, h4")).find(
      (el) => el.textContent?.trim().toLowerCase() === name.toLowerCase(),
    );
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="rounded-2xl bg-card overflow-hidden">
      {/* ── Thumbnail ──────────────────────────────────────── */}
      <div className="relative aspect-[16/9] bg-muted overflow-hidden">
        {c.thumbnail ? (
          <img src={c.thumbnail} alt={c.name ?? "pattern"} className="w-full h-full object-cover" />
        ) : c.previewHtml ? (
          <div
            className="w-full h-full flex items-center justify-center p-6"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.previewHtml) }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground text-[12px] gap-1">
            <ImageOff className="h-5 w-5 opacity-40" />
            Aucun aperçu
          </div>
        )}
      </div>

      {/* ── Body ───────────────────────────────────────────── */}
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            {canEdit ? (
              <input
                value={c.name ?? ""}
                onChange={(e) => update({ name: e.target.value })}
                placeholder="Nom du pattern"
                className="text-base font-semibold bg-transparent border-b border-border focus:border-primary outline-none w-full"
              />
            ) : (
              <h3 className="text-base font-semibold text-foreground tracking-tight">
                {c.name || "Pattern sans nom"}
              </h3>
            )}
          </div>

          {canEdit ? (
            <select
              value={c.category ?? "Navigation"}
              onChange={(e) => update({ category: e.target.value as PatternCategory })}
              className="rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-primary/10 text-primary border-none outline-none cursor-pointer"
            >
              {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          ) : (
            <span className="rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-primary/10 text-primary">
              {c.category ?? "—"}
            </span>
          )}
        </div>

        {canEdit ? (
          <textarea
            value={c.description ?? ""}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="Description courte du pattern…"
            className="w-full rounded-lg bg-muted px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-primary/30 min-h-[48px]"
          />
        ) : c.description ? (
          <p className="text-[13px] text-muted-foreground leading-relaxed">{c.description}</p>
        ) : null}

        {canEdit && (
          <div className="grid grid-cols-2 gap-2">
            <input
              value={c.thumbnail ?? ""}
              onChange={(e) => update({ thumbnail: e.target.value })}
              placeholder="URL thumbnail"
              className="rounded-lg bg-muted px-3 py-1.5 text-[11px] outline-none focus:ring-1 focus:ring-primary/30"
            />
            <input
              value={c.previewHtml ?? ""}
              onChange={(e) => update({ previewHtml: e.target.value })}
              placeholder="HTML inline (alternative)"
              className="rounded-lg bg-muted px-3 py-1.5 text-[11px] outline-none focus:ring-1 focus:ring-primary/30"
            />
          </div>
        )}

        {/* Composants utilisés */}
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            Composants utilisés
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {(c.components ?? []).map((name, i) => (
              <button
                key={i}
                onClick={() => !canEdit && scrollToComponent(name)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors",
                  !canEdit && "hover:bg-primary/10 hover:text-primary cursor-pointer",
                )}
              >
                {name}
                {canEdit && (
                  <span
                    role="button"
                    onClick={(e) => { e.stopPropagation(); removeComponent(i); }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </span>
                )}
              </button>
            ))}
            {canEdit && (
              <div className="inline-flex items-center gap-1">
                <input
                  value={componentInput}
                  onChange={(e) => setComponentInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addComponent(); } }}
                  placeholder="Ajouter…"
                  className="rounded-full bg-muted px-2.5 py-1 text-[11px] outline-none focus:ring-1 focus:ring-primary/30 w-[120px]"
                />
                <button
                  onClick={addComponent}
                  className="inline-flex items-center justify-center rounded-full bg-primary/10 text-primary p-1 hover:bg-primary/20 transition-colors"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
            {!canEdit && (c.components ?? []).length === 0 && (
              <span className="text-[11px] text-muted-foreground">—</span>
            )}
          </div>
        </div>

        {/* Toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-secondary/40 transition-colors"
        >
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {expanded ? "Masquer le pattern" : "Voir le pattern"}
        </button>

        {/* Details + code */}
        {expanded && (
          <div className="space-y-3 pt-2">
            {canEdit ? (
              <textarea
                value={c.details ?? ""}
                onChange={(e) => update({ details: e.target.value })}
                placeholder="Détails du pattern : structure, comportement, anti-patterns…"
                className="w-full rounded-lg bg-muted px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-primary/30 min-h-[80px]"
              />
            ) : c.details ? (
              <p className="text-[13px] text-foreground leading-relaxed whitespace-pre-line">{c.details}</p>
            ) : null}

            {(canEdit || c.code) && (
              <div className="rounded-xl overflow-hidden bg-[hsl(40_6%_10%)]">
                <div className="px-3.5 py-2 bg-[hsl(40_6%_8%)]">
                  <span className="text-[11px] font-medium text-[#FF8A3D] uppercase">Code</span>
                </div>
                {canEdit ? (
                  <textarea
                    value={c.code ?? ""}
                    onChange={(e) => update({ code: e.target.value })}
                    placeholder="// Snippet du pattern"
                    spellCheck={false}
                    className="w-full bg-transparent text-white/90 p-4 outline-none text-[12.5px] leading-[1.6] font-mono min-h-[100px] resize-y"
                  />
                ) : (
                  <pre className="p-4 overflow-x-auto text-[12.5px] leading-[1.6] text-white/90" style={{ fontFamily: "'JetBrains Mono', 'Courier New', monospace" }}>
                    <code>{c.code}</code>
                  </pre>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatternCardBlock;
