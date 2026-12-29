import { useEffect, useId } from "react";
import { FONT_SUGGESTIONS, loadFont } from "@/lib/fonts";
import { safeUrl } from "@/lib/blocks";

export interface TypographyContent {
  family?: string;
  role?: string;
  sample?: string;
  url?: string;
}

interface Props {
  content: TypographyContent;
  canEdit: boolean;
  onChange: (next: TypographyContent) => void;
}

const WEIGHTS = [
  { value: 400, label: "Regular 400" },
  { value: 500, label: "Medium 500" },
  { value: 600, label: "SemiBold 600" },
  { value: 700, label: "Bold 700" },
];
const field = "h-11 w-full rounded-xl border border-line bg-inset px-4 text-sm text-ink placeholder:text-ink-faint focus:border-line-strong focus:bg-white focus:outline-none";
const label = "mb-1.5 block text-small font-medium text-ink";

const TypographyBlock = ({ content, canEdit, onChange }: Props) => {
  const id = useId();
  const { family = "", role = "", sample = "", url = "" } = content;
  const link = safeUrl(url);

  useEffect(() => {
    const t = window.setTimeout(() => loadFont(family), 400);
    return () => window.clearTimeout(t);
  }, [family]);

  const set = (patch: Partial<TypographyContent>) => onChange({ ...content, ...patch });
  const stack = { fontFamily: family ? `'${family.replace(/['"\\;]/g, "")}', sans-serif` : undefined };

  return (
    <div className="space-y-5">
      {canEdit && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-f`} className={label}>Police</label>
            <input id={`${id}-f`} list={`${id}-l`} value={family} onChange={(e) => set({ family: e.target.value })} placeholder="Ex : Playfair Display" className={field} />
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
            <label htmlFor={`${id}-u`} className={label}>Lien de téléchargement</label>
            <input id={`${id}-u`} type="url" value={url} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" className={field} />
          </div>
        </div>
      )}

      {family && (
        <div className="rounded-xl bg-white p-5 text-ink">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-lg font-bold">{family}</p>
            {role && <p className="text-small text-ink-soft">{role}</p>}
          </div>
          <p className="mt-4 break-words text-4xl font-bold leading-tight" style={stack}>{sample || "Voix ambiguë d'un cœur"}</p>
          <p className="mt-3 break-words text-lg leading-relaxed" style={stack}>
            ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz éèêàçœ 0123456789
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-base">
            {WEIGHTS.map((w) => <li key={w.value} style={{ ...stack, fontWeight: w.value }}>{w.label}</li>)}
          </ul>
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="mt-4 inline-flex min-h-11 items-center text-small font-medium text-brand-ink hover:underline">
              Télécharger la police
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export default TypographyBlock;
