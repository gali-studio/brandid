import { useId, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { INDUSTRIES } from "@/data/industries";
import { COUNTRIES } from "@/data/countries";
import { logChange } from "@/lib/changelog";
import { validateIdentity, type BrandIdentity } from "@/lib/identity";

interface Props {
  brandBookId: string;
  initial: BrandIdentity;
  onSaved: (next: BrandIdentity) => void;
}

const label = "mb-1.5 block text-small font-medium text-ink";
const field =
  "w-full rounded-2xl border border-line bg-inset px-5 text-sm text-ink placeholder:text-ink-faint focus:border-line-strong focus:bg-white focus:outline-none";

/** Nom, description, secteur, pays et couleur : modifiables à tout moment après la création. */
const BrandIdentityForm = ({ brandBookId, initial, onSaved }: Props) => {
  const id = useId();
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<BrandIdentity>) => setForm((f) => ({ ...f, ...patch }));
  const dirty = (Object.keys(form) as (keyof BrandIdentity)[]).some((k) => form[k] !== saved[k]);
  const validColor = /^#[0-9A-Fa-f]{6}$/.test(form.primary_color);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = { ...form, name: form.name.trim(), description: form.description.trim(), primary_color: form.primary_color.toUpperCase() };
    const invalid = validateIdentity(next);
    if (invalid) return void toast.error(invalid);
    setBusy(true);
    const { data, error } = await supabase
      .from("brand_books")
      .update({ ...next, sector: next.sector || null, country: next.country || null } as any)
      .eq("id", brandBookId)
      .select("id")
      .maybeSingle();
    setBusy(false);
    if (error || !data) return void toast.error("Modifications non enregistrées. Réessayez.");
    setSaved(next);
    setForm(next);
    onSaved(next);
    toast.success("Identité mise à jour");
    logChange({ brand_book_id: brandBookId, action: "update", entity_label: next.name, metadata: { fields: "identity" } });
  };

  return (
    <form onSubmit={submit} className="space-y-6 rounded-card border border-line bg-white p-6 md:p-8">
      <div>
        <h2 className="text-lg font-bold text-ink">Identité de la marque</h2>
        <p className="mt-1 text-small text-ink-soft">
          Ces informations apparaissent dans vos listes et sur la page publique. Le lien partagé ne change pas.
        </p>
      </div>
      <div>
        <label htmlFor={`${id}-n`} className={label}>Nom</label>
        <input id={`${id}-n`} value={form.name} maxLength={60} required onChange={(e) => set({ name: e.target.value })} className={`h-12 ${field}`} />
      </div>
      <div>
        <label htmlFor={`${id}-d`} className={label}>Description</label>
        <textarea id={`${id}-d`} value={form.description} maxLength={200} rows={3} aria-describedby={`${id}-dl`} onChange={(e) => set({ description: e.target.value })} placeholder="Une phrase qui présente la marque" className={`grow py-3 ${field}`} />
        <p id={`${id}-dl`} className="mt-1 text-small text-ink-soft">{form.description.length}/200 caractères</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <span className={label}>Secteur</span>
          <SearchableSelect options={INDUSTRIES} value={form.sector} onChange={(sector) => set({ sector })} placeholder="Choisir un secteur" label="Secteur" />
        </div>
        <div>
          <span className={label}>Pays</span>
          <SearchableSelect options={COUNTRIES} value={form.country} onChange={(country) => set({ country })} placeholder="Choisir un pays" label="Pays" />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-c`} className={label}>Couleur principale</label>
        <div className="flex items-center gap-3">
          <input type="color" aria-label="Choisir la couleur" value={validColor ? form.primary_color : "#1A1A18"} onChange={(e) => set({ primary_color: e.target.value.toUpperCase() })} className="h-12 w-14 cursor-pointer rounded-xl border border-line bg-white p-1" />
          <input id={`${id}-c`} value={form.primary_color} maxLength={7} spellCheck={false} onChange={(e) => set({ primary_color: e.target.value })} aria-invalid={!validColor} className={`h-12 max-w-[10rem] font-mono ${field}`} />
        </div>
        {!validColor && <p className="mt-1.5 text-small text-danger">Format attendu : #1A1A18.</p>}
      </div>
      <div className="flex gap-3">
        <Button type="submit" variant="black" disabled={!dirty || busy}>{busy ? "Enregistrement…" : "Enregistrer"}</Button>
        {dirty && !busy && <Button type="button" variant="outline" onClick={() => setForm(saved)}>Annuler</Button>}
      </div>
    </form>
  );
};

export default BrandIdentityForm;
