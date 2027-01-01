import { useRef, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { userAssetPath } from "@/lib/storagePath";
import { PERSONA_DETAILS, PERSONA_FIELDS, filledPersonas, type Persona, type PersonaContent } from "@/lib/persona";
import { cn } from "@/lib/utils";

interface Props {
  blockId: string;
  content: PersonaContent;
  canEdit: boolean;
  onChange: (next: PersonaContent) => void;
}

const blank = (): Persona => ({ id: crypto.randomUUID() });
const inputClass = "min-h-11 w-full resize-none rounded-lg border border-line bg-transparent px-3 py-2 text-small text-ink outline-none placeholder:text-ink-faint focus:border-ink";

const PersonaBlock = ({ blockId, content, canEdit, onChange }: Props) => {
  // Un bloc neuf montre une fiche vide, avec un identifiant stable tant que rien n'est saisi.
  const [first] = useState(blank);
  const [opened, setOpened] = useState<string[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const stored = content.personas?.length ? content.personas : [first];
  const list = canEdit ? stored : filledPersonas(content);
  // L'envoi d'une image est long : on repart de la saisie la plus récente à son retour.
  const latest = useRef(stored);
  latest.current = stored;

  const save = (personas: Persona[]) => onChange({ ...content, personas });
  const update = (id: string, patch: Partial<Persona>) => save(latest.current.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const upload = async (id: string, file: File) => {
    setUploading(id);
    try {
      const path = await userAssetPath(`personas/${blockId}/${Date.now()}-${file.name}`);
      const { data, error } = await supabase.storage.from("assets").upload(path, file, { upsert: true });
      if (error) throw error;
      update(id, { image_url: supabase.storage.from("assets").getPublicUrl(data.path).data.publicUrl });
    } catch {
      toast.error("Image non envoyée. Réessayez.");
    } finally {
      setUploading(null);
    }
  };

  const solo = list.length === 1;

  return (
    <div>
      {/* La place vient du bloc, pas de l'écran : un bloc étroit sur grand écran doit empiler. */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
        {list.map((p) => {
          const details = opened.includes(p.id) || PERSONA_DETAILS.some((f) => p[f.key]);
          const fields = details ? [...PERSONA_FIELDS, ...PERSONA_DETAILS] : PERSONA_FIELDS;
          return (
            <article key={p.id} className={cn("min-w-0 rounded-xl border border-line-strong p-4", solo && (p.image_url || canEdit) && "flex flex-wrap gap-x-5")}>
              {(p.image_url || canEdit) && (
                <div className={cn("mb-3", solo && "min-w-0 grow basis-56")}>
                  {p.image_url && <img src={p.image_url} alt={p.name ? `Illustration : ${p.name}` : "Illustration du persona"} className="aspect-[4/3] w-full rounded-lg object-cover" />}
                  {canEdit && (
                    <label className="action-link cursor-pointer">
                      <Upload className="h-4 w-4" aria-hidden />
                      {uploading === p.id ? "Envoi…" : p.image_url ? "Changer l'illustration" : "Ajouter une illustration"}
                      <input type="file" accept="image/*" className="sr-only" disabled={uploading !== null}
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(p.id, f); e.target.value = ""; }} />
                    </label>
                  )}
                </div>
              )}
              <div className={cn("min-w-0", solo && "grow-[999] basis-72")}>
                {canEdit ? (
                  <div className="space-y-2">
                    <input className={cn(inputClass, "font-semibold")} aria-label="Nom et âge" placeholder="Nom et âge" value={p.name ?? ""} onChange={(e) => update(p.id, { name: e.target.value })} />
                    <input className={inputClass} aria-label="Situation" placeholder="Métier, situation" value={p.role ?? ""} onChange={(e) => update(p.id, { role: e.target.value })} />
                    {fields.map((f) => (
                      <label key={f.key} className="block">
                        <span className="meta">{f.label}</span>
                        <textarea className={inputClass} rows={Math.max(1, (p[f.key] ?? "").split("\n").length)} value={p[f.key] ?? ""} onChange={(e) => update(p.id, { [f.key]: e.target.value })} />
                      </label>
                    ))}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {!details && <button type="button" className="action-link" onClick={() => setOpened((o) => [...o, p.id])}>Ajouter des détails</button>}
                      {stored.length > 1 && (
                        <button type="button" className="action-link ml-auto text-danger" onClick={() => { if (window.confirm(`Supprimer ${p.name || "ce persona"} ?`)) save(latest.current.filter((x) => x.id !== p.id)); }}>
                          <Trash2 className="h-4 w-4" aria-hidden /> Supprimer
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    {p.name && <p className="font-semibold text-ink">{p.name}</p>}
                    {p.role && <p className="text-small text-ink-soft">{p.role}</p>}
                    {[...PERSONA_FIELDS, ...PERSONA_DETAILS].filter((f) => p[f.key]?.trim()).map((f) => (
                      <div key={f.key} className="mt-3">
                        <p className="meta">{f.label}</p>
                        <p className="whitespace-pre-wrap text-small text-ink">{p[f.key]}</p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {canEdit && (
        <button type="button" onClick={() => save([...latest.current, blank()])} className="action-link mt-2">
          <Plus className="h-4 w-4" aria-hidden /> Ajouter un persona
        </button>
      )}
    </div>
  );
};

export default PersonaBlock;
