import { useState } from "react";
import { Copy, Check, ExternalLink, Plus, X, Pencil } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import DoDontBlock from "@/components/blocks/DoDontBlock";
import { sanitizeHtml } from "@/lib/sanitize";

type ComponentStatus = "stable" | "beta" | "new";

interface PropDef {
  name: string;
  type: string;
  default: string;
  description: string;
}

interface ComponentCardContent {
  name?: string;
  status?: ComponentStatus;
  figmaUrl?: string;
  previewHtml?: string;       // optional inline HTML to render in the preview tab
  previewImage?: string;      // alternative: a screenshot URL
  code?: string;
  language?: string;          // tsx / jsx / html…
  usage?: string;
  accessibility?: string;
  dodont?: any;               // delegated to DoDontBlock content shape
  props?: PropDef[];
}

interface Props {
  blockId: string;
  content: ComponentCardContent;
  canEdit: boolean;
  onChange: (next: ComponentCardContent) => void;
}

const STATUS_META: Record<ComponentStatus, { label: string; cls: string }> = {
  stable: { label: "Stable", cls: "bg-success/15 text-success" },
  beta: { label: "Bêta", cls: "bg-warning/15 text-warning" },
  new: { label: "Nouveau", cls: "bg-info/15 text-info" },
};

// minimal token highlighter (orange = props/keys, purple = strings/values)
function highlight(code: string): string {
  let html = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  html = html.replace(
    /(["'`])(?:\\.|(?!\1).)*\1/g,
    '<span style="color:#A78BFA">$&</span>',
  );
  html = html.replace(
    /\b([a-zA-Z_][a-zA-Z0-9_]*)(?==)/g,
    '<span style="color:#FF8A3D">$1</span>',
  );
  html = html.replace(
    /\b(const|let|var|return|if|else|function|class|import|export|from|default|new|this|async|await)\b/g,
    '<span style="color:#60A5FA">$&</span>',
  );
  return html;
}

const ComponentCardBlock = ({ content, canEdit, onChange }: Props) => {
  const c = content || {};
  const [tab, setTab] = useState<"preview" | "code" | "guidelines">("preview");
  const [copied, setCopied] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const status = (c.status ?? "stable") as ComponentStatus;
  const meta = STATUS_META[status] ?? STATUS_META.stable;

  const update = (patch: Partial<ComponentCardContent>) => onChange({ ...c, ...patch });

  const copyCode = async () => {
    if (!c.code) return;
    await navigator.clipboard.writeText(c.code);
    setCopied(true);
    toast.success("Code copié ✓");
    setTimeout(() => setCopied(false), 1500);
  };

  const addProp = () => {
    const next = [...(c.props ?? []), { name: "", type: "string", default: "", description: "" }];
    update({ props: next });
  };

  const updateProp = (i: number, patch: Partial<PropDef>) => {
    const next = (c.props ?? []).map((p, idx) => (idx === i ? { ...p, ...patch } : p));
    update({ props: next });
  };

  const removeProp = (i: number) => {
    update({ props: (c.props ?? []).filter((_, idx) => idx !== i) });
  };

  return (
    <div className="rounded-2xl bg-card overflow-hidden">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {canEdit && editingMeta ? (
            <input
              autoFocus
              value={c.name ?? ""}
              onChange={(e) => update({ name: e.target.value })}
              onBlur={() => setEditingMeta(false)}
              placeholder="Nom du composant"
              className="text-lg font-semibold bg-transparent border-b border-border focus:border-primary outline-none min-w-[160px]"
            />
          ) : (
            <h3
              className={cn("text-lg font-semibold text-foreground tracking-tight", canEdit && "cursor-text")}
              onClick={() => canEdit && setEditingMeta(true)}
            >
              {c.name || (canEdit ? "Nom du composant…" : "Composant")}
            </h3>
          )}

          {canEdit ? (
            <select
              value={status}
              onChange={(e) => update({ status: e.target.value as ComponentStatus })}
              className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium border-none outline-none cursor-pointer", meta.cls)}
            >
              <option value="stable">Stable</option>
              <option value="beta">Bêta</option>
              <option value="new">Nouveau</option>
            </select>
          ) : (
            <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", meta.cls)}>
              {meta.label}
            </span>
          )}
        </div>

        {/* Figma link */}
        <div className="shrink-0 flex items-center gap-1">
          {canEdit && (
            <input
              value={c.figmaUrl ?? ""}
              onChange={(e) => update({ figmaUrl: e.target.value })}
              placeholder="URL Figma"
              className="hidden md:block w-[160px] rounded-full bg-muted px-3 py-1 text-[11px] outline-none focus:ring-1 focus:ring-primary/30"
            />
          )}
          {c.figmaUrl ? (
            <a
              href={c.figmaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-secondary/40 transition-colors"
            >
              {/* tiny figma glyph */}
              <svg viewBox="0 0 38 57" className="h-3 w-3" aria-hidden>
                <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
                <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
                <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
                <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 1 9.5 0H19v19H9.5A9.5 9.5 0 0 1 0 9.5z" />
                <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 1 9.5 19H19v19H9.5A9.5 9.5 0 0 1 0 28.5z" />
              </svg>
              Voir dans Figma
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : null}
        </div>
      </div>

      {/* ── Tabs ───────────────────────────────────────────── */}
      <div className="px-5">
        <div className="inline-flex items-center gap-1 rounded-full bg-muted p-1">
          {(["preview", "code", "guidelines"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-full px-3 py-1 text-[12px] font-medium transition-colors",
                tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t === "preview" ? "Preview" : t === "code" ? "Code" : "Guidelines"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Tab content ────────────────────────────────────── */}
      <div className="px-5 pt-3 pb-4">
        {tab === "preview" && (
          <div className="rounded-xl bg-muted p-8 min-h-[160px] flex items-center justify-center overflow-hidden">
            {c.previewImage ? (
              <img src={c.previewImage} alt={c.name ?? "preview"} className="max-h-[280px] object-contain" />
            ) : c.previewHtml ? (
              <div
                className="w-full"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.previewHtml) }}
              />
            ) : (
              <div className="text-center text-[12px] text-muted-foreground space-y-2">
                <p>Aucun aperçu</p>
                {canEdit && (
                  <p className="opacity-70">
                    Édite le bloc pour ajouter une image ou un HTML inline
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {canEdit && tab === "preview" && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              value={c.previewImage ?? ""}
              onChange={(e) => update({ previewImage: e.target.value })}
              placeholder="URL image preview (optionnel)"
              className="rounded-lg bg-muted px-3 py-1.5 text-[11px] outline-none focus:ring-1 focus:ring-primary/30"
            />
            <input
              value={c.previewHtml ?? ""}
              onChange={(e) => update({ previewHtml: e.target.value })}
              placeholder='HTML inline (ex: <button class="...">Click</button>)'
              className="rounded-lg bg-muted px-3 py-1.5 text-[11px] outline-none focus:ring-1 focus:ring-primary/30"
            />
          </div>
        )}

        {tab === "code" && (
          <div className="rounded-xl overflow-hidden bg-[hsl(40_6%_10%)]">
            <div className="flex items-center justify-between px-3.5 py-2 bg-[hsl(40_6%_8%)]">
              {canEdit ? (
                <input
                  value={c.language ?? "tsx"}
                  onChange={(e) => update({ language: e.target.value })}
                  className="bg-transparent text-[11px] font-medium text-[#FF8A3D] uppercase outline-none w-16"
                />
              ) : (
                <span className="text-[11px] font-medium text-[#FF8A3D] uppercase">{c.language || "tsx"}</span>
              )}
              <button
                onClick={copyCode}
                disabled={!c.code}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-white/70 hover:text-white transition-colors disabled:opacity-30"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copié" : "Copier le code"}
              </button>
            </div>
            {canEdit ? (
              <textarea
                value={c.code ?? ""}
                onChange={(e) => update({ code: e.target.value })}
                placeholder="// Colle ton snippet ici"
                spellCheck={false}
                className="w-full bg-transparent text-white/90 p-4 outline-none text-[12.5px] leading-[1.6] font-mono min-h-[140px] resize-y"
              />
            ) : (
              <pre
                className="p-4 overflow-x-auto text-[12.5px] leading-[1.6] text-white/90"
                style={{ fontFamily: "'JetBrains Mono', 'Courier New', monospace" }}
              >
                <code dangerouslySetInnerHTML={{ __html: highlight(c.code || "") }} />
              </pre>
            )}
          </div>
        )}

        {tab === "guidelines" && (
          <div className="space-y-4">
            <Section title="Usage">
              {canEdit ? (
                <textarea
                  value={c.usage ?? ""}
                  onChange={(e) => update({ usage: e.target.value })}
                  placeholder="Quand et comment utiliser ce composant…"
                  className="w-full rounded-lg bg-muted px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-primary/30 min-h-[60px]"
                />
              ) : (
                <p className="text-[13px] text-foreground leading-relaxed whitespace-pre-line">{c.usage || "—"}</p>
              )}
            </Section>

            <Section title="Do / Don't">
              <DoDontBlock
                blockId={`comp-dodont`}
                content={c.dodont || {}}
                canEdit={canEdit}
                onChange={(next) => update({ dodont: next })}
              />
            </Section>

            <Section title="Accessibilité">
              {canEdit ? (
                <textarea
                  value={c.accessibility ?? ""}
                  onChange={(e) => update({ accessibility: e.target.value })}
                  placeholder="Notes A11y : ARIA roles, navigation clavier, contrastes…"
                  className="w-full rounded-lg bg-muted px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-primary/30 min-h-[60px]"
                />
              ) : (
                <p className="text-[13px] text-foreground leading-relaxed whitespace-pre-line">{c.accessibility || "—"}</p>
              )}
            </Section>
          </div>
        )}
      </div>

      {/* ── Props table ────────────────────────────────────── */}
      <div className="px-5 pb-5">
        <div className="rounded-xl bg-muted/60 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Props</h4>
            {canEdit && (
              <button
                onClick={addProp}
                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
              >
                <Plus className="h-3 w-3" /> Ajouter
              </button>
            )}
          </div>
          {(c.props && c.props.length > 0) ? (
            <div className="overflow-x-auto">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="px-4 py-2 font-medium">Prop</th>
                    <th className="px-4 py-2 font-medium">Type</th>
                    <th className="px-4 py-2 font-medium">Défaut</th>
                    <th className="px-4 py-2 font-medium">Description</th>
                    {canEdit && <th className="w-8" />}
                  </tr>
                </thead>
                <tbody>
                  {c.props.map((p, i) => (
                    <tr key={i} className="align-top">
                      <td className="px-4 py-2 font-mono text-[#FF8A3D]">
                        {canEdit ? (
                          <input
                            value={p.name}
                            onChange={(e) => updateProp(i, { name: e.target.value })}
                            placeholder="propName"
                            className="bg-transparent w-full outline-none focus:bg-card rounded px-1"
                          />
                        ) : p.name}
                      </td>
                      <td className="px-4 py-2 font-mono text-[#A78BFA]">
                        {canEdit ? (
                          <input
                            value={p.type}
                            onChange={(e) => updateProp(i, { type: e.target.value })}
                            placeholder="string"
                            className="bg-transparent w-full outline-none focus:bg-card rounded px-1"
                          />
                        ) : p.type}
                      </td>
                      <td className="px-4 py-2 font-mono text-muted-foreground">
                        {canEdit ? (
                          <input
                            value={p.default}
                            onChange={(e) => updateProp(i, { default: e.target.value })}
                            placeholder="—"
                            className="bg-transparent w-full outline-none focus:bg-card rounded px-1"
                          />
                        ) : (p.default || "—")}
                      </td>
                      <td className="px-4 py-2 text-foreground">
                        {canEdit ? (
                          <input
                            value={p.description}
                            onChange={(e) => updateProp(i, { description: e.target.value })}
                            placeholder="Description"
                            className="bg-transparent w-full outline-none focus:bg-card rounded px-1"
                          />
                        ) : p.description}
                      </td>
                      {canEdit && (
                        <td className="px-2 py-2">
                          <button onClick={() => removeProp(i)} className="text-muted-foreground hover:text-destructive">
                            <X className="h-3 w-3" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-4 py-3 text-[12px] text-muted-foreground">Aucune prop documentée</div>
          )}
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">{title}</h4>
    {children}
  </div>
);

export default ComponentCardBlock;
