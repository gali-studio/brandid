import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  title: string;
  /** Valeur actuelle, lisible sans rien ouvrir. */
  value: ReactNode;
  action: string;
  initial?: string;
  type?: "text" | "email" | "tel" | "password";
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
  /** Remplace le champ simple (ex. téléphone avec indicatif). */
  control?: (field: { id: string; value: string; onChange: (next: string) => void; onCancel: () => void }) => ReactNode;
  /** Renvoie true si c'est enregistré : le champ se referme. */
  onSave: (value: string) => Promise<boolean>;
}

/** Un réglage se lit d'abord ; il ne devient un champ que si l'on veut le changer. */
const SettingsField = ({ title, value, action, initial = "", type = "text", placeholder, autoComplete, hint, control, onSave }: Props) => {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Un mot de passe peut commencer ou finir par une espace : on ne le retouche jamais.
  const clean = (v: string) => (type === "password" ? v : v.trim());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draft === null) return;
    setBusy(true);
    const ok = await onSave(clean(draft));
    setBusy(false);
    if (ok) setDraft(null);
  };

  return (
    <section className="border-b border-line py-5 first:pt-0 last:border-b-0">
      <h3 className="text-body font-semibold text-ink">{title}</h3>
      {draft === null ? (
        <>
          <p className="mt-1.5 break-words text-sm text-ink">{value}</p>
          {hint && <p className="mt-1 text-small text-ink-soft">{hint}</p>}
          <button type="button" onClick={() => setDraft(initial)} className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-brand-ink hover:underline md:min-h-8">{action}</button>
        </>
      ) : (
        <form onSubmit={submit} className="mt-2 max-w-md">
          <label htmlFor={id} className="sr-only">{title}</label>
          {control ? control({ id, value: draft, onChange: setDraft, onCancel: () => setDraft(null) }) : (
          <Input
            id={id}
            type={type}
            autoFocus
            value={draft}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-describedby={hint ? `${id}-aide` : undefined}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") setDraft(null) }}
          />
          )}
          {hint && <p id={`${id}-aide`} className="mt-1.5 text-small text-ink-soft">{hint}</p>}
          <div className="mt-3 flex gap-2">
            <Button type="submit" variant="black" size="sm" disabled={busy || clean(draft) === initial}>{busy ? "Enregistrement…" : "Enregistrer"}</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setDraft(null)}>Annuler</Button>
          </div>
        </form>
      )}
    </section>
  );
};

export default SettingsField;
