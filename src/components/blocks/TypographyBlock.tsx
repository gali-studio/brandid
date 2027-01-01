import { useEffect, useId, useRef, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import TypeStyles from "@/components/blocks/TypeStyles";
import { supabase } from "@/integrations/supabase/client";
import { safeUrl } from "@/lib/blocks";
import { downloadAsset } from "@/lib/downloadAsset";
import { FONT_SUGGESTIONS, loadFont } from "@/lib/fonts";
import { userAssetPath } from "@/lib/storagePath";
import {
  availableWeights, canDownload, FONT_EXTENSIONS, fontExtension, fontStack, GOOGLE_WEIGHTS, LICENSES, readFontName, registerFontFiles, WEIGHT_NAMES,
  type FontLicense, type TypographyContent,
} from "@/lib/typography";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/uploadRules";
import { useContext } from "react";
import { DownloadsContext } from "@/lib/downloads";

export type { TypographyContent };

interface Props {
  blockId?: string;
  content: TypographyContent;
  canEdit: boolean;
  onChange: (next: TypographyContent) => void;
}

const field = "h-11 w-full rounded-xl border border-line bg-inset px-4 text-sm text-ink placeholder:text-ink-faint focus:border-line-strong focus:bg-white focus:outline-none";
const label = "mb-1.5 block text-small font-medium text-ink";

async function send(folder: string, file: File, contentType: string): Promise<string> {
  const path = await userAssetPath(`${folder}/${Date.now()}-${file.name}`);
  const { data, error } = await supabase.storage.from("assets").upload(path, file, { upsert: true, contentType });
  if (error) throw error;
  return supabase.storage.from("assets").getPublicUrl(data.path).data.publicUrl;
}

const TypographyBlock = ({ blockId = "bloc", content, canEdit, onChange }: Props) => {
  const id = useId();
  const { family = "", role = "", sample = "", url = "", files = [], license, licenseUrl, styles = [], pair = "", images = [] } = content;
  const link = safeUrl(url);
  const [trial, setTrial] = useState("");
  const [busy, setBusy] = useState(false);
  const canGet = useContext(DownloadsContext);
  // Un envoi est long : au retour, on repart de la saisie la plus récente.
  const latest = useRef(content);
  latest.current = content;

  useEffect(() => {
    const t = window.setTimeout(() => { if (!files.length) loadFont(family); loadFont(pair); }, 400);
    return () => window.clearTimeout(t);
  }, [family, pair, files.length]);
  useEffect(() => { if (files.length) registerFontFiles(files); }, [files]);

  const set = (patch: Partial<TypographyContent>) => onChange({ ...latest.current, ...patch });
  const stack = { fontFamily: fontStack(content) };
  const weights = availableWeights(content);
  const phrase = sample || "Voix ambiguë d'un cœur";

  const work = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } catch {
      toast.error("Fichier non envoyé. Réessayez.");
    } finally {
      setBusy(false);
    }
  };

  const addFonts = (list: File[]) => work(async () => {
    for (const file of list) {
      const ext = fontExtension(file.name);
      if (!FONT_EXTENSIONS.includes(ext)) { toast.error(`${file.name} : formats acceptés WOFF2, WOFF, TTF ou OTF`); continue; }
      if (file.size > MAX_UPLOAD_BYTES) { toast.error(`${file.name} : fichier trop lourd (${MAX_UPLOAD_MB} Mo maximum)`); continue; }
      const uploaded = await send(`fonts/${blockId}`, file, `font/${ext}`);
      const { family: guess, ...meta } = readFontName(file.name);
      latest.current = { ...latest.current, family: latest.current.family || guess, files: [...(latest.current.files ?? []), { url: uploaded, name: file.name, ...meta }] };
      onChange(latest.current);
    }
  });

  const addImages = (list: File[]) => work(async () => {
    for (const file of list) {
      if (!file.type.startsWith("image/") || file.size > MAX_UPLOAD_BYTES) { toast.error(`${file.name} : image refusée`); continue; }
      const uploaded = await send(`fonts/${blockId}/images`, file, file.type);
      const next = [...(latest.current.images ?? []), { url: uploaded }];
      latest.current = { ...latest.current, images: next };
      onChange(latest.current);
    }
  });

  const download = async (name: string, fileUrl: string) => {
    try {
      await downloadAsset({ name, format: fontExtension(name), file_url: fileUrl });
    } catch {
      toast.error("Téléchargement impossible.");
    }
  };

  const toggleWeight = (w: number) => {
    const on = weights.includes(w) ? weights.filter((x) => x !== w) : [...weights, w].sort((a, b) => a - b);
    if (on.length) set({ weights: on });
  };

  const picker = (text: string, accept: string, onFiles: (l: File[]) => void, disabled = false) => (
    <label className={`action-link ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
      <Upload className="h-4 w-4" aria-hidden /> {busy ? "Envoi…" : text}
      <input type="file" multiple accept={accept} className="sr-only" disabled={disabled || busy}
        onChange={(e) => { const l = Array.from(e.target.files ?? []); if (l.length) onFiles(l); e.target.value = ""; }} />
    </label>
  );

  return (
    <div className="space-y-5">
      {canEdit && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-f`} className={label}>Police</label>
              <input id={`${id}-f`} list={`${id}-l`} value={family} onChange={(e) => set({ family: e.target.value })} placeholder="Ex : Figtree" className={field} />
              <datalist id={`${id}-l`}>{FONT_SUGGESTIONS.map((f) => <option key={f} value={f} />)}</datalist>
            </div>
            <div>
              <label htmlFor={`${id}-r`} className={label}>Usage</label>
              <input id={`${id}-r`} value={role} onChange={(e) => set({ role: e.target.value })} placeholder="Ex : titres et accroches" className={field} />
            </div>
            <div>
              <label htmlFor={`${id}-s`} className={label}>Phrase d'exemple</label>
              <input id={`${id}-s`} value={sample} onChange={(e) => set({ sample: e.target.value })} placeholder="Une phrase de la marque" className={field} />
            </div>
            <div>
              <label htmlFor={`${id}-u`} className={label}>Lien vers l'éditeur de la police</label>
              <input id={`${id}-u`} type="url" value={url} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" className={field} />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-line p-4">
            <p className="text-small font-semibold text-ink">Vos fichiers de police</p>
            <label className="block text-xs text-ink-soft">
              Licence (à choisir avant d'importer)
              <select value={license ?? ""} onChange={(e) => set({ license: (e.target.value || undefined) as FontLicense | undefined })} className={field}>
                <option value="">Choisir…</option>
                {LICENSES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </label>
            {license === "restricted" ? (
              <p className="text-xs text-danger">
                N'importez pas cette police : un fichier envoyé est accessible à qui en a l'adresse. Nommez-la et montrez-la en image.
              </p>
            ) : (
              <p className="text-xs text-ink-soft">WOFF2, WOFF, TTF ou OTF, un fichier par graisse. Un fichier envoyé est accessible à qui en a l'adresse.</p>
            )}
            {files.length > 0 && (
              <ul className="space-y-1">
                {files.map((f) => (
                  <li key={f.url} className="flex items-center justify-between gap-2 text-xs text-ink">
                    <span className="min-w-0 truncate">{f.name}</span>
                    <span className="flex items-center gap-2 text-ink-soft">
                      {f.variable ? "variable" : f.weight}{f.italic ? " italique" : ""}
                      <button type="button" aria-label={`Retirer ${f.name}`} onClick={() => set({ files: files.filter((x) => x.url !== f.url) })} className="grid h-11 w-11 place-items-center text-danger">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-4">
              {picker("Importer les fichiers", ".woff2,.woff,.ttf,.otf", addFonts, !license || license === "restricted")}
              {canDownload(content) && picker(licenseUrl ? "Changer le texte de licence" : "Ajouter le texte de licence", ".txt,.pdf,.md", ([file]) => work(async () => {
                if (file.size > MAX_UPLOAD_BYTES) { toast.error("Fichier trop lourd."); return; }
                set({ licenseUrl: await send(`fonts/${blockId}/licence`, file, file.type || "text/plain") });
              }))}
            </div>
          </div>

          {!files.length && family && (
            <fieldset>
              <legend className={label}>Graisses autorisées</legend>
              <div className="flex flex-wrap gap-2">
                {GOOGLE_WEIGHTS.map((w) => (
                  <button key={w} type="button" aria-pressed={weights.includes(w)} onClick={() => toggleWeight(w)}
                    className={`min-h-11 rounded-lg border px-3 text-small ${weights.includes(w) ? "border-ink bg-ink text-white" : "border-line text-ink"}`}>
                    {WEIGHT_NAMES[w]} {w}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </>
      )}

      {family && (
        <div className="space-y-4 rounded-xl bg-white p-5 text-ink">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-lg font-bold">{family}</p>
            {role && <p className="text-small text-ink-soft">{role}</p>}
          </div>
          <p className="break-words text-4xl font-bold leading-tight" style={stack}>{trial || phrase}</p>
          <p className="break-words text-lg leading-relaxed" style={stack}>
            ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz éèêàçœ 0123456789
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-base">
            {(files.some((f) => f.variable) ? GOOGLE_WEIGHTS : weights).map((w) => <li key={w} style={{ ...stack, fontWeight: w }}>{WEIGHT_NAMES[w]} {w}</li>)}
          </ul>
          {!canEdit && (
            <label className="block text-xs text-ink-soft">
              Essayez avec votre texte
              <input value={trial} onChange={(e) => setTrial(e.target.value)} className={field} />
            </label>
          )}
          <div className="flex flex-wrap gap-x-4">
            {canGet && canDownload(content) && files.map((f) => (
              <button key={f.url} type="button" onClick={() => download(f.name, f.url)} className="action-link">
                <Download className="h-4 w-4" aria-hidden /> {f.name}
              </button>
            ))}
            {canGet && canDownload(content) && files.length > 0 && licenseUrl && (
              <button type="button" onClick={() => download(`licence.${fontExtension(licenseUrl)}`, licenseUrl)} className="action-link">
                <Download className="h-4 w-4" aria-hidden /> Texte de licence
              </button>
            )}
            {!files.length && !FONT_SUGGESTIONS.slice(-2).includes(family) && (
              <a href={`https://fonts.google.com/?query=${encodeURIComponent(family)}`} target="_blank" rel="noopener noreferrer nofollow" className="action-link">
                Chercher sur Google Fonts
              </a>
            )}
            {link && (
              <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="action-link">
                Page de l'éditeur
              </a>
            )}
          </div>
        </div>
      )}

      {family && (canEdit || styles.length > 0) && (
        <TypeStyles styles={styles} weights={weights} fontFamily={stack.fontFamily} fallbackText={phrase} trial={trial} canEdit={canEdit} onChange={(next) => set({ styles: next })} />
      )}

      {family && (canEdit || pair) && (
        <div className="space-y-3">
          {canEdit && (
            <div>
              <label htmlFor={`${id}-p`} className={label}>Associer à une police de texte courant</label>
              <input id={`${id}-p`} list={`${id}-l`} value={pair} onChange={(e) => set({ pair: e.target.value })} placeholder="Ex : IBM Plex Mono" className={field} />
            </div>
          )}
          {pair && (
            <div className="rounded-xl border border-line bg-white p-5 text-ink">
              <p className="text-label font-semibold uppercase text-ink-soft">Duo {family} + {pair}</p>
              <p className="mt-2 break-words text-3xl font-bold leading-tight" style={stack}>{trial || phrase}</p>
              <p className="mt-2 text-base leading-relaxed" style={{ fontFamily: `'${pair.replace(/['"\\;]/g, "")}', sans-serif` }}>
                Ce paragraphe montre le texte courant sous un titre : vérifiez que les deux polices se distinguent sans se gêner.
              </p>
            </div>
          )}
        </div>
      )}

      {(canEdit || images.length > 0) && (
        <div className="space-y-3">
          {images.length > 0 && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {images.map((img, i) => (
                <li key={img.url}>
                  <img src={img.url} alt={img.caption || `Application de ${family || "la police"}`} className="aspect-[4/3] w-full rounded-xl object-cover" />
                  {canEdit ? (
                    <div className="mt-1 flex gap-1">
                      <input value={img.caption ?? ""} aria-label={`Légende de l'image ${i + 1}`} placeholder="Légende" onChange={(e) => set({ images: images.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)) })} className={field} />
                      <button type="button" aria-label={`Retirer l'image ${i + 1}`} onClick={() => set({ images: images.filter((_, j) => j !== i) })} className="grid h-11 w-11 shrink-0 place-items-center text-danger">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : img.caption ? <p className="mt-1 text-small text-ink-soft">{img.caption}</p> : null}
                </li>
              ))}
            </ul>
          )}
          {canEdit && picker("Ajouter des images d'application", "image/*", addImages)}
        </div>
      )}
    </div>
  );
};

export default TypographyBlock;
