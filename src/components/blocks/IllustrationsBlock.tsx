import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { userAssetPath } from "@/lib/storagePath";
import { toast } from "sonner";
import { Upload, Download, Copy, Trash2, Pencil, X, Plus } from "lucide-react";
import { useContext } from "react";
import { DownloadsContext } from "@/lib/downloads";

interface Illustration {
  id: string;
  name: string;
  url: string;
  tags: string[];
}

interface IllustrationsBlockProps {
  blockId: string;
  brandBookId?: string | null;
  content: any;
  canEdit: boolean;
  onChange: (next: any) => void;
}

const STYLE_OPTIONS = ["Flat", "Isométrique", "3D", "Hand-drawn"];

export default function IllustrationsBlock({ blockId, brandBookId, content, canEdit, onChange }: IllustrationsBlockProps) {
  const items: Illustration[] = content.items ?? [];
  const style: string = content.style ?? "Flat";
  const palette: string[] = content.palette ?? ["#FF5E1F", "#111010", "#EDEDEC"];
  const rules: string = content.rules ?? "Garder un style cohérent sur toutes les illustrations. Privilégier les compositions épurées et les couleurs de la marque.";
  const [editing, setEditing] = useState(false);
  const canGet = useContext(DownloadsContext);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const update = (patch: any) => onChange({ ...content, items, style, palette, rules, ...patch });

  const uploadFiles = async (files: FileList | File[]) => {
    if (!brandBookId) {
      toast.error("Brand book non identifié");
      return;
    }
    setUploading(true);
    const next: Illustration[] = [...items];
    for (const file of Array.from(files)) {
      if (!/\.(svg|png|jpg|jpeg|webp|gif)$/i.test(file.name)) {
        toast.error(`${file.name} : format non supporté`);
        continue;
      }
      try {
        const path = await userAssetPath(`illustrations/${brandBookId}/${blockId}/${Date.now()}-${file.name}`);
        const { error } = await supabase.storage.from("assets").upload(path, file, { upsert: true });
        if (error) throw error;
        const { data: urlData } = supabase.storage.from("assets").getPublicUrl(path);
        next.push({
          id: crypto.randomUUID(),
          name: file.name.replace(/\.[^.]+$/, ""),
          url: urlData.publicUrl,
          tags: [],
        });
      } catch (e: any) {
        toast.error(`Échec ${file.name}: ${e.message}`);
      }
    }
    update({ items: next });
    setUploading(false);
    toast.success("Illustrations ajoutées");
  };

  const removeItem = (id: string) => {
    update({ items: items.filter((i) => i.id !== id) });
  };

  const updateItem = (id: string, patch: Partial<Illustration>) => {
    update({ items: items.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
  };

  const downloadItem = async (item: Illustration) => {
    try {
      const res = await fetch(item.url);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Téléchargement impossible");
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("URL copiée");
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6">
      {canEdit && (
        <div className="flex justify-end">
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary/80"
          >
            <Pencil className="h-3 w-3" />
            {editing ? "Terminer" : "Éditer"}
          </button>
        </div>
      )}

      {/* Upload zone */}
      {canEdit && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInput.current?.click()}
          className={`rounded-xl p-6 text-center cursor-pointer transition-colors ${
            dragOver ? "bg-primary/5 ring-2 ring-primary/40" : "bg-secondary/50 ring-2 ring-dashed ring-muted-foreground/15 hover:ring-primary/30"
          }`}
        >
          <input
            ref={fileInput}
            type="file"
            multiple
            accept=".svg,.png,.jpg,.jpeg,.webp,.gif"
            className="hidden"
            onChange={(e) => e.target.files && uploadFiles(e.target.files)}
          />
          <Upload className="mx-auto h-5 w-5 text-muted-foreground mb-2" />
          <div className="text-xs font-medium text-foreground">
            {uploading ? "Upload en cours…" : "Glisser-déposer ou cliquer pour ajouter"}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">SVG · PNG · JPG · WEBP · GIF</div>
        </div>
      )}

      {/* Gallery */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="group space-y-2">
              <div className="relative aspect-square rounded-xl bg-night overflow-hidden flex items-center justify-center p-4">
                <img src={item.url} alt={item.name} className="max-h-full max-w-full object-contain" />
                {/* Hover actions */}
                {canGet && <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => downloadItem(item)}
                    className="rounded-full bg-white/15 backdrop-blur p-2 text-white hover:bg-white/25"
                    title="Télécharger"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => copyUrl(item.url)}
                    className="rounded-full bg-white/15 backdrop-blur p-2 text-white hover:bg-white/25"
                    title="Copier l'URL"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {canEdit && (
                    <button
                      onClick={() => removeItem(item.id)}
                      className="rounded-full bg-destructive/90 p-2 text-white hover:bg-destructive"
                      title="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>}
              </div>
              {canEdit && editing ? (
                <input
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  className="w-full bg-transparent text-xs font-medium text-foreground outline-none border-b border-transparent focus:border-primary"
                />
              ) : (
                <div className="text-xs font-medium text-foreground truncate">{item.name}</div>
              )}
              {/* Tags */}
              <div className="flex flex-wrap gap-1">
                {(item.tags ?? []).map((tag, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                    {tag}
                    {canEdit && editing && (
                      <button
                        onClick={() => updateItem(item.id, { tags: item.tags.filter((_, idx) => idx !== i) })}
                        className="hover:text-danger"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    )}
                  </span>
                ))}
                {canEdit && editing && (
                  <button
                    onClick={() => {
                      const tag = prompt("Nouveau tag");
                      if (tag) updateItem(item.id, { tags: [...item.tags, tag] });
                    }}
                    className="inline-flex items-center gap-0.5 rounded-full bg-secondary/50 px-2 py-0.5 text-xs text-muted-foreground hover:bg-secondary"
                  >
                    <Plus className="h-2.5 w-2.5" /> tag
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-xs text-muted-foreground">Aucune illustration</div>
      )}

      {/* Guidelines */}
      <section className="rounded-xl bg-secondary/40 p-4 space-y-4">
        <h4 className="text-label font-semibold uppercase tracking-wider text-muted-foreground">Guidelines d'usage</h4>

        {/* Style */}
        <div>
          <div className="text-xs font-medium text-muted-foreground mb-1.5">Style</div>
          {canEdit && editing ? (
            <select
              value={style}
              onChange={(e) => update({ style: e.target.value })}
              className="rounded-md bg-background px-3 py-1.5 text-xs text-foreground"
            >
              {STYLE_OPTIONS.map((s) => <option key={s}>{s}</option>)}
            </select>
          ) : (
            <span className="inline-block rounded-full bg-background px-3 py-1 text-xs font-medium text-foreground">{style}</span>
          )}
        </div>

        {/* Palette */}
        <div>
          <div className="text-xs font-medium text-muted-foreground mb-1.5">Palette utilisée</div>
          <div className="flex flex-wrap gap-2">
            {palette.map((color, i) => (
              <div key={i} className="group/sw flex items-center gap-2 rounded-full bg-background pr-3 pl-1 py-1">
                <div className="h-5 w-5 rounded-full" style={{ backgroundColor: color }} />
                {canEdit && editing ? (
                  <>
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => {
                        const next = [...palette];
                        next[i] = e.target.value;
                        update({ palette: next });
                      }}
                      className="h-5 w-5 rounded cursor-pointer bg-transparent"
                    />
                    <button
                      onClick={() => update({ palette: palette.filter((_, idx) => idx !== i) })}
                      className="text-danger"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </>
                ) : (
                  <span className="text-xs font-mono text-foreground">{color}</span>
                )}
              </div>
            ))}
            {canEdit && editing && (
              <button
                onClick={() => update({ palette: [...palette, "#000000"] })}
                className="rounded-full bg-background px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                + couleur
              </button>
            )}
          </div>
        </div>

        {/* Rules */}
        <div>
          <div className="text-xs font-medium text-muted-foreground mb-1.5">Règles éditoriales</div>
          {canEdit && editing ? (
            <textarea
              value={rules}
              onChange={(e) => update({ rules: e.target.value })}
              rows={3}
              className="w-full rounded-md bg-background px-3 py-2 text-xs text-foreground resize-none"
            />
          ) : (
            <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">{rules}</p>
          )}
        </div>
      </section>
    </div>
  );
}
