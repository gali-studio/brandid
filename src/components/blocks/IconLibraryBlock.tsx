import { useState, useRef, useCallback, useMemo } from "react";
import { Upload, Search, Download, Copy, Trash2, Check, Pencil } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { userAssetPath } from "@/lib/storagePath";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────
interface IconItem {
  id: string;          // unique id (uuid-ish)
  name: string;        // file name without extension
  url: string;         // public url
  path: string;        // storage path (for delete)
  svg?: string;        // raw svg markup (sanitized) — optional, fetched on demand
}

interface SizeDef {
  key: string;
  px: number;
  label: string;
}

export interface IconLibraryContent {
  icons?: IconItem[];
  sizes?: SizeDef[];
  rules?: string;
}

interface Props {
  blockId: string;
  brandBookId?: string | null;
  content: IconLibraryContent;
  canEdit: boolean;
  onChange: (next: IconLibraryContent) => void;
}

const DEFAULT_SIZES: SizeDef[] = [
  { key: "xs", px: 12, label: "xs" },
  { key: "sm", px: 16, label: "sm" },
  { key: "md", px: 24, label: "md" },
  { key: "lg", px: 32, label: "lg" },
  { key: "xl", px: 48, label: "xl" },
];

const DEFAULT_RULES =
  "Utiliser la taille 24px pour les interfaces, 16px pour les labels inline, 32px pour les états vides ou les en-têtes de carte.";

// Very light SVG sanitizer — strips <script>, on* handlers and javascript: urls.
function sanitizeSvg(raw: string): string {
  let s = raw;
  s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
  s = s.replace(/\son\w+\s*=\s*"[^"]*"/gi, "");
  s = s.replace(/\son\w+\s*=\s*'[^']*'/gi, "");
  s = s.replace(/javascript:/gi, "");
  // Force currentColor so icons inherit text color
  s = s.replace(/fill="(?!none)([^"]*)"/gi, 'fill="currentColor"');
  s = s.replace(/stroke="(?!none)([^"]*)"/gi, 'stroke="currentColor"');
  return s.trim();
}

function genId() {
  return `icn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function IconLibraryBlock({
  blockId,
  brandBookId,
  content,
  canEdit,
  onChange,
}: Props) {
  const icons = content.icons ?? [];
  const sizes = content.sizes ?? DEFAULT_SIZES;
  const rules = content.rules ?? DEFAULT_RULES;

  const [search, setSearch] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingRules, setEditingRules] = useState(false);
  const [rulesDraft, setRulesDraft] = useState(rules);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return icons;
    return icons.filter((i) => i.name.toLowerCase().includes(q));
  }, [icons, search]);

  // ─── Upload handlers ──────────────────────────────────────────
  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      if (!canEdit) return;
      const list = Array.from(files).filter(
        (f) => f.type === "image/svg+xml" || f.name.toLowerCase().endsWith(".svg"),
      );
      if (!list.length) {
        toast.error("Seuls les fichiers SVG sont acceptés");
        return;
      }
      setUploading(true);
      const folder = brandBookId ? `icons/${brandBookId}` : `icons/_orphan`;
      const newIcons: IconItem[] = [];
      try {
        for (const file of list) {
          const raw = await file.text();
          const safe = sanitizeSvg(raw);
          const id = genId();
          const baseName = file.name.replace(/\.svg$/i, "");
          const path = await userAssetPath(`${folder}/${id}-${baseName}.svg`);
          const blob = new Blob([safe], { type: "image/svg+xml" });
          const { error } = await supabase.storage
            .from("assets")
            .upload(path, blob, { upsert: true, contentType: "image/svg+xml" });
          if (error) {
            console.error(error);
            toast.error(`Échec upload ${file.name}`);
            continue;
          }
          const { data: urlData } = supabase.storage.from("assets").getPublicUrl(path);
          newIcons.push({
            id,
            name: baseName,
            url: urlData.publicUrl,
            path,
            svg: safe,
          });
        }
        if (newIcons.length) {
          onChange({ ...content, icons: [...icons, ...newIcons] });
          toast.success(`${newIcons.length} icône${newIcons.length > 1 ? "s" : ""} ajoutée${newIcons.length > 1 ? "s" : ""}`);
        }
      } finally {
        setUploading(false);
      }
    },
    [canEdit, brandBookId, icons, content, onChange],
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (!canEdit) return;
    if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
  };

  // ─── Per-icon actions ─────────────────────────────────────────
  const handleDownload = (icon: IconItem) => {
    const a = document.createElement("a");
    a.href = icon.url;
    a.download = `${icon.name}.svg`;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopySvg = async (icon: IconItem) => {
    try {
      let svg = icon.svg;
      if (!svg) {
        const res = await fetch(icon.url);
        svg = sanitizeSvg(await res.text());
      }
      await navigator.clipboard.writeText(svg);
      setCopiedId(icon.id);
      toast.success("SVG copié");
      setTimeout(() => setCopiedId(null), 1200);
    } catch {
      toast.error("Impossible de copier");
    }
  };

  const handleDelete = async (icon: IconItem) => {
    if (!canEdit) return;
    if (!confirm(`Supprimer l'icône "${icon.name}" ?`)) return;
    try {
      await supabase.storage.from("assets").remove([icon.path]);
    } catch (e) {
      // non-blocking — still remove from block
      console.warn(e);
    }
    onChange({ ...content, icons: icons.filter((i) => i.id !== icon.id) });
  };

  // ─── Sizes editing ────────────────────────────────────────────
  const updateSize = (key: string, patch: Partial<SizeDef>) => {
    onChange({
      ...content,
      sizes: sizes.map((s) => (s.key === key ? { ...s, ...patch } : s)),
    });
  };

  // ─── Rules saving ─────────────────────────────────────────────
  const saveRules = () => {
    onChange({ ...content, rules: rulesDraft });
    setEditingRules(false);
  };

  // ═════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6">
      {/* Search + upload bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A7876] pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher une icône…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-full bg-[#F5F4F2] text-sm text-[#1A1A18] placeholder:text-[#9E9A97] focus:outline-none focus:bg-white transition-colors"
          />
        </div>
        {canEdit && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".svg,image/svg+xml"
              multiple
              hidden
              onChange={(e) => e.target.files && uploadFiles(e.target.files)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="h-10 px-5 rounded-full bg-[#1A1A18] text-white text-sm font-medium hover:bg-[#2a2826] transition-colors disabled:opacity-50 inline-flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Upload…" : "Importer SVG"}
            </button>
          </>
        )}
      </div>

      {/* Drop zone (only in edit mode and when no icons yet, or always thin) */}
      {canEdit && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "rounded-[14px] border border-dashed transition-colors px-4 py-6 text-center text-sm",
            dragOver
              ? "border-[#FF6600] bg-[rgba(255,102,0,0.04)] text-[#FF6600]"
              : "border-[rgba(0,0,0,0.12)] bg-[#F5F4F2] text-[#7A7876]",
          )}
        >
          Déposez vos fichiers SVG ici, ou cliquez sur « Importer SVG »
        </div>
      )}

      {/* Icons grid */}
      {filtered.length === 0 ? (
        <div className="rounded-[14px] bg-[#F5F4F2] p-10 text-center text-sm text-[#7A7876]">
          {icons.length === 0
            ? "Aucune icône pour le moment."
            : "Aucune icône ne correspond à votre recherche."}
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {filtered.map((icon) => (
            <div key={icon.id} className="group relative flex flex-col items-center gap-2">
              <div className="relative w-full aspect-square rounded-[14px] bg-[#111010] flex items-center justify-center overflow-hidden">
                {icon.svg ? (
                  <div
                    className="text-white"
                    style={{ width: 32, height: 32 }}
                    // sanitized at upload — safe
                    dangerouslySetInnerHTML={{ __html: icon.svg }}
                  />
                ) : (
                  <img
                    src={icon.url}
                    alt={icon.name}
                    width={32}
                    height={32}
                    style={{ filter: "invert(1)" }}
                    loading="lazy"
                  />
                )}

                {/* Hover actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDownload(icon)}
                    title="Télécharger"
                    className="h-7 w-7 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopySvg(icon)}
                    title="Copier le SVG"
                    className="h-7 w-7 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center"
                  >
                    {copiedId === icon.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleDelete(icon)}
                      title="Supprimer"
                      className="h-7 w-7 rounded-full bg-white/15 hover:bg-[#FF6600] text-white inline-flex items-center justify-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="text-xs text-[#7A7876] truncate w-full text-center" title={icon.name}>
                {icon.name}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sizes documented */}
      <div>
        <div className="text-[11px] uppercase tracking-wider text-[#9E9A97] mb-3">Tailles</div>
        <div className="rounded-[14px] bg-[#F5F4F2] p-5">
          <div className="flex flex-wrap gap-6 items-end">
            {sizes.map((s) => (
              <div key={s.key} className="flex flex-col items-center gap-2">
                <div
                  className="bg-[#111010] rounded-md flex items-center justify-center text-white"
                  style={{ width: Math.max(s.px + 16, 40), height: Math.max(s.px + 16, 40) }}
                >
                  <div
                    style={{ width: s.px, height: s.px }}
                    className="bg-white rounded-sm"
                  />
                </div>
                {canEdit ? (
                  <input
                    type="number"
                    min={4}
                    max={128}
                    value={s.px}
                    onChange={(e) => updateSize(s.key, { px: Number(e.target.value) || 0 })}
                    className="w-14 text-center text-xs rounded-md bg-white px-2 py-1 text-[#1A1A18] focus:outline-none"
                  />
                ) : (
                  <div className="text-xs text-[#1A1A18] font-mono">{s.px}px</div>
                )}
                <div className="text-[10px] uppercase tracking-wider text-[#9E9A97]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rules */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] uppercase tracking-wider text-[#9E9A97]">Règles d'usage</div>
          {canEdit && !editingRules && (
            <button
              type="button"
              onClick={() => {
                setRulesDraft(rules);
                setEditingRules(true);
              }}
              className="text-xs text-[#7A7876] hover:text-[#1A1A18] inline-flex items-center gap-1"
            >
              <Pencil className="h-3 w-3" /> Éditer
            </button>
          )}
        </div>
        {editingRules ? (
          <div className="space-y-2">
            <textarea
              value={rulesDraft}
              onChange={(e) => setRulesDraft(e.target.value)}
              rows={4}
              className="w-full rounded-[14px] bg-white p-4 text-sm text-[#1A1A18] focus:outline-none resize-none"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setEditingRules(false)}
                className="h-8 px-4 rounded-full bg-[#F5F4F2] text-[#1A1A18] text-xs hover:bg-[#EDEDEC]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={saveRules}
                className="h-8 px-4 rounded-full bg-[#1A1A18] text-white text-xs hover:bg-[#2a2826]"
              >
                Enregistrer
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-[14px] bg-[#F5F4F2] p-4 text-sm text-[#1A1A18] leading-relaxed whitespace-pre-wrap">
            {rules}
          </div>
        )}
      </div>
    </div>
  );
}
