import { useState } from "react";
import { Copy, Check, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────
interface ShadowDef {
  level: number;
  name: string;
  css: string;
  usage: string;
}

interface BorderDef {
  width: string;   // "0.5px" | "1px" | "2px"
  style: string;   // "solid" | "dashed" | "dotted"
  color: string;   // hex / hsla
  usage: string;
}

interface RadiusDef {
  key: string;
  px: string;      // "0" | "4px" | "9999px"
  label: string;
}

export interface ElevationContent {
  shadows?: ShadowDef[];
  borders?: BorderDef[];
  radii?: RadiusDef[];
}

interface Props {
  blockId: string;
  content: ElevationContent;
  canEdit: boolean;
  onChange: (next: ElevationContent) => void;
}

const DEFAULT_SHADOWS: ShadowDef[] = [
  { level: 0, name: "Flat", css: "none", usage: "Fond de page" },
  { level: 1, name: "Raised", css: "0 1px 3px rgba(0,0,0,0.2)", usage: "Cards" },
  { level: 2, name: "Floating", css: "0 4px 12px rgba(0,0,0,0.25)", usage: "Dropdowns" },
  { level: 3, name: "Modal", css: "0 8px 32px rgba(0,0,0,0.35)", usage: "Modales" },
  { level: 4, name: "Overlay", css: "0 16px 64px rgba(0,0,0,0.45)", usage: "Drawers" },
];

const DEFAULT_BORDERS: BorderDef[] = [
  { width: "0.5px", style: "solid", color: "rgba(0,0,0,0.06)", usage: "Séparateurs subtils" },
  { width: "1px", style: "solid", color: "rgba(0,0,0,0.12)", usage: "Cards, inputs" },
  { width: "2px", style: "solid", color: "#1A1A18", usage: "Focus, sélection" },
];

const DEFAULT_RADII: RadiusDef[] = [
  { key: "none", px: "0", label: "none" },
  { key: "sm", px: "4px", label: "sm" },
  { key: "md", px: "8px", label: "md" },
  { key: "lg", px: "12px", label: "lg" },
  { key: "xl", px: "16px", label: "xl" },
  { key: "2xl", px: "24px", label: "2xl" },
  { key: "full", px: "9999px", label: "full" },
];

// ─── Copy helper ──────────────────────────────────────────────
function CopyButton({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copié");
      setTimeout(() => setCopied(false), 1200);
    } catch {
      toast.error("Impossible de copier");
    }
  };
  return (
    <button
      type="button"
      onClick={handle}
      title="Copier"
      className={cn(
        "inline-flex items-center justify-center h-7 w-7 rounded-full bg-[#F5F4F2] hover:bg-[#EDEDEC] text-[#6B6967] transition-colors",
        className,
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#16a34a]" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
export default function ElevationBlock({ blockId, content, canEdit, onChange }: Props) {
  const shadows = content.shadows ?? DEFAULT_SHADOWS;
  const borders = content.borders ?? DEFAULT_BORDERS;
  const radii = content.radii ?? DEFAULT_RADII;

  const [editing, setEditing] = useState<null | "shadows" | "borders" | "radii">(null);

  // ─── Mutations ────────────────────────────────────────────────
  const updateShadow = (i: number, patch: Partial<ShadowDef>) => {
    onChange({ ...content, shadows: shadows.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) });
  };
  const removeShadow = (i: number) =>
    onChange({ ...content, shadows: shadows.filter((_, idx) => idx !== i) });
  const addShadow = () =>
    onChange({
      ...content,
      shadows: [
        ...shadows,
        { level: shadows.length, name: "Custom", css: "0 2px 6px rgba(0,0,0,0.15)", usage: "" },
      ],
    });

  const updateBorder = (i: number, patch: Partial<BorderDef>) => {
    onChange({ ...content, borders: borders.map((b, idx) => (idx === i ? { ...b, ...patch } : b)) });
  };
  const removeBorder = (i: number) =>
    onChange({ ...content, borders: borders.filter((_, idx) => idx !== i) });
  const addBorder = () =>
    onChange({
      ...content,
      borders: [...borders, { width: "1px", style: "solid", color: "rgba(0,0,0,0.12)", usage: "" }],
    });

  const updateRadius = (i: number, patch: Partial<RadiusDef>) => {
    onChange({ ...content, radii: radii.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) });
  };
  const removeRadius = (i: number) =>
    onChange({ ...content, radii: radii.filter((_, idx) => idx !== i) });
  const addRadius = () =>
    onChange({
      ...content,
      radii: [...radii, { key: `r${radii.length}`, px: "8px", label: `radius-${radii.length}` }],
    });

  // ─── Section header ───────────────────────────────────────────
  const SectionHeader = ({
    title,
    section,
  }: {
    title: string;
    section: "shadows" | "borders" | "radii";
  }) => (
    <div className="flex items-center justify-between mb-4">
      <div className="text-[11px] uppercase tracking-wider text-[#9E9A97]">{title}</div>
      {canEdit && (
        <button
          type="button"
          onClick={() => setEditing(editing === section ? null : section)}
          className="text-xs text-[#7A7876] hover:text-[#1A1A18] inline-flex items-center gap-1"
        >
          <Pencil className="h-3 w-3" />
          {editing === section ? "Terminer" : "Éditer"}
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-10">
      {/* ─── ELEVATION (SHADOWS) ─────────────────────────────────── */}
      <section>
        <SectionHeader title="Élévation" section="shadows" />

        {/* Visual previews */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-5">
          {shadows.map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-3">
              <div
                className="w-full h-24 rounded-[14px] bg-[#161514] flex items-center justify-center text-white/60 text-xs"
                style={{ boxShadow: s.css === "none" ? undefined : s.css }}
              >
                Niveau {s.level}
              </div>
              <div className="text-center">
                <div className="text-xs font-semibold text-[#1A1A18]">{s.name}</div>
                <div className="text-[10px] text-[#9E9A97] mt-0.5">{s.usage}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="rounded-[14px] bg-[#F5F4F2] overflow-hidden">
          <div className="grid grid-cols-[60px_120px_1fr_140px_40px] gap-3 px-4 py-2.5 text-[10px] uppercase tracking-wider text-[#9E9A97]">
            <div>Niveau</div>
            <div>Nom</div>
            <div>CSS</div>
            <div>Usage</div>
            <div></div>
          </div>
          {shadows.map((s, i) => (
            <div
              key={i}
              className="grid grid-cols-[60px_120px_1fr_140px_40px] gap-3 px-4 py-3 items-center bg-white/60 hover:bg-white transition-colors text-sm"
            >
              <div className="text-[#1A1A18] font-mono text-xs">{s.level}</div>
              {editing === "shadows" ? (
                <input
                  value={s.name}
                  onChange={(e) => updateShadow(i, { name: e.target.value })}
                  className="bg-white rounded-md px-2 py-1 text-xs focus:outline-none"
                />
              ) : (
                <div className="text-[#1A1A18] font-medium text-xs">{s.name}</div>
              )}
              {editing === "shadows" ? (
                <input
                  value={s.css}
                  onChange={(e) => updateShadow(i, { css: e.target.value })}
                  className="bg-white rounded-md px-2 py-1 text-xs font-mono focus:outline-none"
                />
              ) : (
                <code className="text-[11px] text-[#1A1A18] font-mono truncate">{s.css}</code>
              )}
              {editing === "shadows" ? (
                <input
                  value={s.usage}
                  onChange={(e) => updateShadow(i, { usage: e.target.value })}
                  className="bg-white rounded-md px-2 py-1 text-xs focus:outline-none"
                />
              ) : (
                <div className="text-xs text-[#6B6967] truncate">{s.usage}</div>
              )}
              <div className="flex items-center justify-end gap-1">
                <CopyButton value={`box-shadow: ${s.css};`} />
                {editing === "shadows" && (
                  <button
                    type="button"
                    onClick={() => removeShadow(i)}
                    className="h-7 w-7 rounded-full hover:bg-[#FF6600]/10 text-[#7A7876] hover:text-[#FF6600] inline-flex items-center justify-center"
                    title="Supprimer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {editing === "shadows" && (
            <button
              type="button"
              onClick={addShadow}
              className="w-full py-2.5 text-xs text-[#7A7876] hover:text-[#1A1A18] hover:bg-white/80 inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" /> Ajouter un niveau
            </button>
          )}
        </div>
      </section>

      {/* ─── BORDERS ─────────────────────────────────────────────── */}
      <section>
        <SectionHeader title="Bordures" section="borders" />

        <div className="rounded-[14px] bg-[#F5F4F2] overflow-hidden">
          <div className="grid grid-cols-[120px_120px_1fr_1fr_60px_40px] gap-3 px-4 py-2.5 text-[10px] uppercase tracking-wider text-[#9E9A97]">
            <div>Width</div>
            <div>Style</div>
            <div>Couleur</div>
            <div>Usage</div>
            <div>Aperçu</div>
            <div></div>
          </div>
          {borders.map((b, i) => (
            <div
              key={i}
              className="grid grid-cols-[120px_120px_1fr_1fr_60px_40px] gap-3 px-4 py-3 items-center bg-white/60 hover:bg-white transition-colors text-sm"
            >
              {editing === "borders" ? (
                <input
                  value={b.width}
                  onChange={(e) => updateBorder(i, { width: e.target.value })}
                  className="bg-white rounded-md px-2 py-1 text-xs font-mono focus:outline-none"
                />
              ) : (
                <code className="text-[11px] text-[#1A1A18] font-mono">{b.width}</code>
              )}
              {editing === "borders" ? (
                <select
                  value={b.style}
                  onChange={(e) => updateBorder(i, { style: e.target.value })}
                  className="bg-white rounded-md px-2 py-1 text-xs focus:outline-none"
                >
                  <option value="solid">solid</option>
                  <option value="dashed">dashed</option>
                  <option value="dotted">dotted</option>
                </select>
              ) : (
                <div className="text-xs text-[#1A1A18]">{b.style}</div>
              )}
              {editing === "borders" ? (
                <input
                  value={b.color}
                  onChange={(e) => updateBorder(i, { color: e.target.value })}
                  className="bg-white rounded-md px-2 py-1 text-xs font-mono focus:outline-none"
                />
              ) : (
                <code className="text-[11px] text-[#6B6967] font-mono truncate">{b.color}</code>
              )}
              {editing === "borders" ? (
                <input
                  value={b.usage}
                  onChange={(e) => updateBorder(i, { usage: e.target.value })}
                  className="bg-white rounded-md px-2 py-1 text-xs focus:outline-none"
                />
              ) : (
                <div className="text-xs text-[#6B6967] truncate">{b.usage}</div>
              )}
              <div
                className="h-8 rounded-md bg-white"
                style={{ border: `${b.width} ${b.style} ${b.color}` }}
              />
              <div className="flex items-center justify-end gap-1">
                <CopyButton value={`border: ${b.width} ${b.style} ${b.color};`} />
                {editing === "borders" && (
                  <button
                    type="button"
                    onClick={() => removeBorder(i)}
                    className="h-7 w-7 rounded-full hover:bg-[#FF6600]/10 text-[#7A7876] hover:text-[#FF6600] inline-flex items-center justify-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {editing === "borders" && (
            <button
              type="button"
              onClick={addBorder}
              className="w-full py-2.5 text-xs text-[#7A7876] hover:text-[#1A1A18] hover:bg-white/80 inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" /> Ajouter une bordure
            </button>
          )}
        </div>
      </section>

      {/* ─── RADIUS ──────────────────────────────────────────────── */}
      <section>
        <SectionHeader title="Arrondis" section="radii" />

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {radii.map((r, i) => (
            <div key={i} className="flex flex-col items-center gap-2.5">
              <div
                className="w-full aspect-square bg-[#FF6600]"
                style={{ borderRadius: r.px }}
              />
              <div className="text-center w-full">
                {editing === "radii" ? (
                  <>
                    <input
                      value={r.label}
                      onChange={(e) => updateRadius(i, { label: e.target.value })}
                      className="w-full text-center text-xs rounded-md bg-white px-2 py-1 mb-1 focus:outline-none"
                    />
                    <input
                      value={r.px}
                      onChange={(e) => updateRadius(i, { px: e.target.value })}
                      className="w-full text-center text-[10px] font-mono rounded-md bg-white px-2 py-1 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeRadius(i)}
                      className="mt-1 text-[10px] text-[#FF6600] hover:underline"
                    >
                      Supprimer
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-semibold text-[#1A1A18]">{r.label}</div>
                    <div className="text-[10px] text-[#9E9A97] font-mono mb-1.5">{r.px}</div>
                    <CopyButton
                      value={`border-radius: ${r.px};`}
                      className="mx-auto"
                    />
                  </>
                )}
              </div>
            </div>
          ))}
          {editing === "radii" && (
            <button
              type="button"
              onClick={addRadius}
              className="flex flex-col items-center justify-center aspect-square rounded-[14px] bg-white border border-dashed border-[rgba(0,0,0,0.12)] text-[#7A7876] hover:text-[#1A1A18] hover:border-[#1A1A18] transition-colors text-xs gap-1"
            >
              <Plus className="h-4 w-4" />
              Ajouter
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
