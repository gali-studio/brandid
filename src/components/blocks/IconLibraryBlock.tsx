import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { Check, Upload } from "lucide-react";
import { toast } from "sonner";
import IconGrid, { DEFAULT_GRID } from "@/components/blocks/IconGrid";
import { supabase } from "@/integrations/supabase/client";
import { downloadBlob } from "@/lib/downloadAsset";
import { filterIcons, iconExt, iconName, iconType, makeZip, readZip, TAG_OPTIONS, type IconGridSettings, type IconItem, type IconTags } from "@/lib/icons";
import { sanitizeSvg } from "@/lib/sanitize";
import { userAssetPath } from "@/lib/storagePath";
import { MAX_UPLOAD_BYTES } from "@/lib/uploadRules";
import { useContext } from "react";
import { DownloadsContext } from "@/lib/downloads";

// La liste des icônes Lucide ne se charge que si on l'ouvre.
const LucidePicker = lazy(() => import("@/components/blocks/LucidePicker"));

export interface IconLibraryContent {
  icons?: IconItem[];
  rules?: string;
  grid?: IconGridSettings;
  /** Ce que la section montre : tout, la bibliothèque seule ou la grille seule. */
  show?: "all" | "library" | "grid";
}

interface Props {
  blockId: string;
  brandBookId?: string | null;
  content: IconLibraryContent;
  canEdit: boolean;
  onChange: (next: IconLibraryContent) => void;
}

const field = "h-11 w-full rounded-lg border border-line bg-white px-3 text-small text-ink";
const chip = (on: boolean) => `min-h-11 rounded-lg border px-3 text-small ${on ? "border-ink bg-ink text-white" : "border-line text-ink"}`;

function TagFields({ tags, onChange }: { tags: IconTags; onChange: (t: IconTags) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-4">
      {TAG_OPTIONS.map((o) => (
        <label key={o.key} className="text-xs text-ink-soft">
          {o.label}
          <select value={tags[o.key] ?? ""} onChange={(e) => onChange({ ...tags, [o.key]: e.target.value || undefined })} className={field}>
            <option value="">Non précisé</option>
            {o.values.map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
      ))}
      <label className="text-xs text-ink-soft">
        Catégorie
        <input value={tags.category ?? ""} onChange={(e) => onChange({ ...tags, category: e.target.value || undefined })} placeholder="Actions" className={field} />
      </label>
    </div>
  );
}

export default function IconLibraryBlock({ brandBookId, content, canEdit, onChange }: Props) {
  const icons = content.icons ?? [];
  const show = content.show ?? "all";
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<IconTags>({});
  const [picked, setPicked] = useState<string[]>([]);
  const [tags, setTags] = useState<IconTags>({});
  const [classing, setClassing] = useState(false);
  const [mode, setMode] = useState<"files" | "code" | "lucide">("files");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const canGet = useContext(DownloadsContext);
  // Un import est long : au retour, on repart de la saisie la plus récente.
  const latest = useRef(content);
  latest.current = content;

  const set = (patch: Partial<IconLibraryContent>) => {
    latest.current = { ...latest.current, ...patch };
    onChange(latest.current);
  };

  const clean = useMemo(() => new Map(icons.filter((i) => i.svg).map((i) => [i.id, sanitizeSvg(i.svg!)])), [icons]);
  const shown = filterIcons(icons, search, filters);
  const selected = icons.filter((i) => picked.includes(i.id));
  const model = selected[0] ?? icons[0];

  const store = async (name: string, ext: string, body: Blob | string): Promise<IconItem> => {
    const id = crypto.randomUUID();
    const path = await userAssetPath(`icons/${brandBookId ?? "_orphan"}/${id}-${name}.${ext}`);
    const type = iconType(`x.${ext}`);
    const { error } = await supabase.storage.from("assets").upload(path, typeof body === "string" ? new Blob([body], { type }) : body, { upsert: true, contentType: type });
    if (error) throw error;
    const url = supabase.storage.from("assets").getPublicUrl(path).data.publicUrl;
    return { id, name, url, path, ...tags, ...(typeof body === "string" ? { svg: body } : { ext }) };
  };

  const add = async (items: { name: string; ext: string; body: () => Promise<Blob | string> }[]) => {
    setBusy(true);
    let done = 0;
    for (const item of items) {
      try {
        const body = await item.body();
        if (!body) { toast.error(`${item.name} : SVG illisible`); continue; }
        const icon = await store(item.name, item.ext, body);
        set({ icons: [...(latest.current.icons ?? []), icon] });
        done++;
      } catch {
        toast.error(`${item.name} : envoi impossible`);
      }
    }
    if (done) toast.success(done > 1 ? `${done} icônes ajoutées` : "Icône ajoutée");
    setBusy(false);
  };

  const addFiles = async (list: File[]) => {
    const files: File[] = [];
    for (const file of list) {
      if (file.size > MAX_UPLOAD_BYTES) { toast.error(`${file.name} : fichier trop lourd`); continue; }
      if (iconExt(file.name) !== "zip") { files.push(file); continue; }
      try {
        files.push(...readZip(new Uint8Array(await file.arrayBuffer())));
      } catch {
        toast.error(`${file.name} : ZIP illisible ou trop lourd`);
      }
    }
    const ok = files.filter((f) => iconType(f.name));
    if (!ok.length) { toast.error("Formats acceptés : SVG, PNG, WebP ou ZIP"); return; }
    await add(ok.map((f) => {
      const ext = iconExt(f.name);
      return { name: iconName(f.name), ext, body: async () => (ext === "svg" ? sanitizeSvg(await f.text()) : f) };
    }));
  };

  const data = async (i: IconItem) => clean.get(i.id) ?? new Uint8Array(await (await fetch(i.url)).arrayBuffer());

  const download = async () => {
    try {
      const files = await Promise.all(selected.map(async (i) => ({ name: i.name, ext: i.ext ?? "svg", data: await data(i) })));
      if (files.length === 1) downloadBlob(new Blob([files[0].data as BlobPart], { type: iconType(`x.${files[0].ext}`) }), `${files[0].name}.${files[0].ext}`);
      else downloadBlob(new Blob([makeZip(files) as BlobPart], { type: "application/zip" }), "icones.zip");
    } catch {
      toast.error("Téléchargement impossible.");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(selected.map((i) => clean.get(i.id)).filter(Boolean).join("\n"));
      toast.success("Code copié");
    } catch {
      toast.error("Impossible de copier");
    }
  };

  const remove = async () => {
    if (!confirm(`Retirer ${selected.length} icône(s) ? Les fichiers seront supprimés.`)) return;
    set({ icons: icons.filter((i) => !picked.includes(i.id)) });
    setPicked([]);
    const { error } = await supabase.storage.from("assets").remove(selected.map((i) => i.path));
    if (error) toast.error("Fichiers retirés du bloc, mais pas du stockage.");
  };

  return (
    <div className="space-y-5">
      {canEdit && (
        <label className="block max-w-xs text-xs text-ink-soft">
          Cette section montre
          <select value={show} onChange={(e) => set({ show: e.target.value as IconLibraryContent["show"], grid: latest.current.grid ?? DEFAULT_GRID })} className={field}>
            <option value="all">La bibliothèque et la grille</option>
            <option value="library">La bibliothèque seule</option>
            <option value="grid">La grille seule</option>
          </select>
        </label>
      )}

      {canEdit && show !== "grid" && (
        <div className="space-y-3 rounded-xl border border-line p-4">
          <div className="flex flex-wrap gap-2">
            {([["files", "Importer des fichiers"], ["code", "Coller du code SVG"], ["lucide", "Choisir dans Lucide"]] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className={chip(mode === k)}>{l}</button>
            ))}
          </div>
          <details>
            <summary className="action-link cursor-pointer">Classer ce que j'ajoute</summary>
            <TagFields tags={tags} onChange={setTags} />
          </details>
          {mode === "files" && (
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (!busy) addFiles(Array.from(e.dataTransfer.files)); }}
              className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong p-4 text-center text-small text-ink-soft"
            >
              <Upload className="h-4 w-4" aria-hidden />
              {busy ? "Envoi…" : "Un ou plusieurs fichiers : SVG, PNG, WebP, ou un ZIP"}
              <input type="file" multiple accept=".svg,.png,.webp,.zip" className="sr-only" disabled={busy}
                onChange={(e) => { const l = Array.from(e.target.files ?? []); if (l.length) addFiles(l); e.target.value = ""; }} />
            </label>
          )}
          {mode === "code" && (
            <div className="space-y-2">
              <label className="block text-xs text-ink-soft">Code SVG<textarea value={code} onChange={(e) => setCode(e.target.value)} rows={4} placeholder="<svg …>" className={`${field} h-auto py-2 font-mono`} /></label>
              <button type="button" disabled={busy || !code.trim()} className="action-link disabled:opacity-50"
                onClick={async () => { await add([{ name: "icone", ext: "svg", body: async () => sanitizeSvg(code) }]); setCode(""); }}>
                Ajouter ce code
              </button>
            </div>
          )}
          {mode === "lucide" && <Suspense fallback={<p className="text-xs text-ink-soft">Chargement…</p>}><LucidePicker disabled={busy} onPick={(name, svg) => add([{ name, ext: "svg", body: async () => sanitizeSvg(svg) }])} /></Suspense>}
        </div>
      )}

      {show !== "grid" && (
        <div className="space-y-3">
          {icons.length > 0 && (
            <>
              <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher une icône" placeholder="Rechercher une icône…" className={field} />
              {[...TAG_OPTIONS.map((o) => o.key), "category" as const].map((key) => {
                const values = [...new Set(icons.map((i) => i[key]).filter(Boolean))] as string[];
                return values.length > 0 && (
                  <div key={key} className="flex flex-wrap gap-2">
                    {values.map((v) => (
                      <button key={v} type="button" aria-pressed={filters[key] === v} onClick={() => setFilters({ ...filters, [key]: filters[key] === v ? undefined : v })} className={chip(filters[key] === v)}>{v}</button>
                    ))}
                  </div>
                );
              })}
            </>
          )}
          {shown.length === 0 ? (
            <p className="rounded-xl bg-inset p-8 text-center text-small text-ink-soft">{icons.length ? "Aucune icône ne correspond." : "Aucune icône pour le moment."}</p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {shown.map((i) => {
                const on = picked.includes(i.id);
                return (
                  <li key={i.id}>
                    <button type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== i.id) : [...picked, i.id])}
                      className={`relative flex w-full flex-col items-center gap-2 rounded-xl border bg-white px-1 py-3 text-ink ${on ? "border-2 border-ink" : "border-line"}`}>
                      {on && <Check className="absolute right-1 top-1 h-4 w-4" aria-hidden />}
                      {clean.has(i.id)
                        ? <span className="block h-8 w-8 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: clean.get(i.id)! }} />
                        : <img src={i.url} alt="" loading="lazy" className="h-8 w-8 object-contain" />}
                      <span className="w-full truncate text-xs text-ink-soft" title={i.name}>{i.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {shown.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4">
              <button type="button" className="action-link" onClick={() => setPicked(selected.length ? [] : shown.map((i) => i.id))}>
                {selected.length ? "Tout désélectionner" : "Tout sélectionner"}
              </button>
              {selected.length > 0 && (
                <>
                  <span className="text-small font-semibold">{selected.length} sélectionnée(s)</span>
                  {canGet && <button type="button" className="action-link" onClick={download}>{selected.length > 1 ? "Télécharger en ZIP" : "Télécharger"}</button>}
                  {canGet && selected.some((i) => clean.has(i.id)) && <button type="button" className="action-link" onClick={copy}>Copier le code</button>}
                  {canEdit && <button type="button" className="action-link" onClick={() => setClassing(!classing)}>Classer</button>}
                  {canEdit && <button type="button" className="action-link text-danger" onClick={remove}>Retirer</button>}
                </>
              )}
            </div>
          )}
          {canEdit && classing && selected.length > 0 && (
            <div className="space-y-2 rounded-xl border border-line p-3">
              <TagFields tags={tags} onChange={setTags} />
              <button type="button" className="action-link" onClick={() => {
                const patch = Object.fromEntries(Object.entries(tags).filter(([, v]) => v));
                set({ icons: icons.map((i) => (picked.includes(i.id) ? { ...i, ...patch } : i)) });
                setClassing(false);
              }}>Appliquer à la sélection</button>
              {selected.length === 1 && (
                <label className="block text-xs text-ink-soft">Nom<input value={selected[0].name} onChange={(e) => set({ icons: icons.map((i) => (i.id === selected[0].id ? { ...i, name: e.target.value } : i)) })} className={field} /></label>
              )}
            </div>
          )}
        </div>
      )}

      {show !== "library" && (canEdit || content.grid) && (
        <IconGrid grid={content.grid ?? DEFAULT_GRID} svg={model && clean.get(model.id)} src={model && !model.svg ? model.url : undefined} canEdit={canEdit} onChange={(grid) => set({ grid })} />
      )}

      {canEdit ? (
        <label className="block text-xs text-ink-soft">Règles d'usage
          <textarea value={content.rules ?? ""} rows={3} onChange={(e) => set({ rules: e.target.value })} placeholder="Ex : 16 px dans un bouton, 20 px en navigation." className={`${field} h-auto py-2`} />
        </label>
      ) : content.rules ? <p className="whitespace-pre-wrap rounded-xl bg-inset p-4 text-small text-ink">{content.rules}</p> : null}
    </div>
  );
}
