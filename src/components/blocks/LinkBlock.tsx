import { useId } from "react";
import { ExternalLink } from "lucide-react";
import { safeUrl } from "@/lib/blocks";

export interface LinkContent {
  url?: string;
  title?: string;
  description?: string;
}

interface Props {
  content: LinkContent;
  canEdit: boolean;
  onChange: (next: LinkContent) => void;
}

const field = "h-11 w-full rounded-xl border border-line bg-inset px-4 text-sm text-ink placeholder:text-ink-faint focus:border-line-strong focus:bg-white focus:outline-none";
const label = "mb-1.5 block text-small font-medium text-ink";

const LinkBlock = ({ content, canEdit, onChange }: Props) => {
  const id = useId();
  const { url = "", title = "", description = "" } = content;
  const href = safeUrl(url);
  const set = (patch: Partial<LinkContent>) => onChange({ ...content, ...patch });

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-u`} className={label}>Adresse</label>
            <input id={`${id}-u`} type="url" value={url} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" className={field} />
            {url && !href && <p className="mt-1 text-small text-danger">Cette adresse n'est pas valide.</p>}
          </div>
          <div>
            <label htmlFor={`${id}-t`} className={label}>Titre</label>
            <input id={`${id}-t`} value={title} onChange={(e) => set({ title: e.target.value })} placeholder="Ex : Site de la marque" className={field} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-d`} className={label}>Description (facultatif)</label>
            <input id={`${id}-d`} value={description} onChange={(e) => set({ description: e.target.value })} className={field} />
          </div>
        </div>
      )}
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="flex min-h-14 items-center gap-4 rounded-xl bg-white px-4 py-3 text-ink transition-colors hover:bg-page">
          <ExternalLink className="h-5 w-5 shrink-0 text-brand-ink" aria-hidden />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{title || new URL(href).hostname}</span>
            {description && <span className="block text-small text-ink-soft">{description}</span>}
          </span>
        </a>
      )}
    </div>
  );
};

export default LinkBlock;
