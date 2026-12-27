import { useId } from "react";

export interface SpacingContent {
  values?: number[];
  raw?: string;
  note?: string;
}

interface Props {
  content: SpacingContent;
  canEdit: boolean;
  onChange: (next: SpacingContent) => void;
}

const parse = (raw: string) =>
  [...new Set(raw.split(/[^\d.]+/).map(Number).filter((n) => n > 0 && n <= 400))].sort((a, b) => a - b).slice(0, 16);

const SpacingBlock = ({ content, canEdit, onChange }: Props) => {
  const id = useId();
  const values = content.values ?? [];
  const max = Math.max(1, ...values);
  const field = "w-full rounded-xl border border-line bg-inset px-4 text-sm text-ink placeholder:text-ink-faint focus:border-line-strong focus:bg-white focus:outline-none";

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-v`} className="mb-1.5 block text-small font-medium text-ink">Valeurs en pixels</label>
            <input
              id={`${id}-v`}
              inputMode="numeric"
              value={content.raw ?? values.join(", ")}
              onChange={(e) => onChange({ ...content, raw: e.target.value, values: parse(e.target.value) })}
              placeholder="4, 8, 12, 16, 24, 32"
              className={`h-11 ${field}`}
            />
          </div>
          <div>
            <label htmlFor={`${id}-n`} className="mb-1.5 block text-small font-medium text-ink">Règle d'usage</label>
            <input id={`${id}-n`} value={content.note ?? ""} onChange={(e) => onChange({ ...content, note: e.target.value })} placeholder="Ex : 16 px entre deux éléments" className={`h-11 ${field}`} />
          </div>
        </div>
      )}
      {values.length > 0 && (
        <ul className="space-y-2">
          {values.map((v) => (
            <li key={v} className="flex items-center gap-4">
              <span className="w-12 shrink-0 text-right font-mono text-small text-ink-soft">{v} px</span>
              <span className="h-4 rounded-sm bg-brand" style={{ width: `min(${v}px, ${(v / max) * 75}%)` }} />
            </li>
          ))}
        </ul>
      )}
      {!canEdit && content.note && <p className="text-sm text-ink-soft">{content.note}</p>}
    </div>
  );
};

export default SpacingBlock;
