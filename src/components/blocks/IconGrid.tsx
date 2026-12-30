import type { IconGridSettings } from "@/lib/icons";

export const GRID_SIZES = [16, 20, 24, 32, 48];
export const DEFAULT_GRID: IconGridSettings = { size: 24, margin: 2 };
const SIDE = 192;

const chip = (on: boolean) => `min-h-11 min-w-11 rounded-lg border px-3 text-small ${on ? "border-ink bg-ink text-white" : "border-line text-ink"}`;
const num = "h-11 w-20 rounded-lg border border-line bg-white px-2 text-small text-ink";

interface Props {
  grid: IconGridSettings;
  /** Dessin montré sur la grille (SVG déjà nettoyé) ou image. */
  svg?: string;
  src?: string;
  canEdit: boolean;
  onChange: (next: IconGridSettings) => void;
}

const Art = ({ svg, src, size }: { svg?: string; src?: string; size: number }) =>
  svg ? <span className="block [&>svg]:h-full [&>svg]:w-full" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
    : src ? <img src={src} alt="" style={{ width: size, height: size }} className="object-contain" />
      : <span className="block rounded-sm border-2 border-current" style={{ width: size, height: size }} />;

export default function IconGrid({ grid, svg, src, canEdit, onChange }: Props) {
  const size = Math.min(128, Math.max(8, grid.size || 24));
  const margin = Math.min(Math.floor(size / 4), Math.max(0, grid.margin || 0));
  const u = SIDE / size;
  const inner = SIDE - 2 * margin * u;
  const set = (patch: Partial<IconGridSettings>) => onChange({ ...grid, ...patch });
  const lines = Array.from({ length: size - 1 }, (_, i) => `M${(i + 1) * u} 0V${SIDE}M0 ${(i + 1) * u}H${SIDE}`).join("");

  return (
    <div className="space-y-3 rounded-xl border border-line bg-white p-4 text-ink">
      <p className="text-small font-semibold">Grille {size} × {size}, marge {margin} · tailles {GRID_SIZES.join(", ")} px</p>
      {canEdit && (
        <div className="flex flex-wrap items-end gap-2">
          {GRID_SIZES.map((s) => <button key={s} type="button" aria-pressed={size === s} onClick={() => set({ size: s })} className={chip(size === s)}>{s}</button>)}
          <label className="text-xs text-ink-soft">Personnalisée<br /><input type="number" min={8} max={128} value={grid.size} onChange={(e) => set({ size: Number(e.target.value) })} className={num} /></label>
          <label className="text-xs text-ink-soft">Marge<br /><input type="number" min={0} max={32} value={grid.margin} onChange={(e) => set({ margin: Number(e.target.value) })} className={num} /></label>
          <button type="button" aria-pressed={!!grid.keys} onClick={() => set({ keys: !grid.keys })} className={chip(!!grid.keys)}>Formes repères</button>
          <button type="button" aria-pressed={!!grid.touch} onClick={() => set({ touch: !grid.touch })} className={chip(!!grid.touch)}>Zone tactile 44</button>
        </div>
      )}
      <div className="flex flex-wrap items-end gap-6">
        <div className="relative max-w-full" style={{ width: SIDE, height: SIDE }}>
          <svg width={SIDE} height={SIDE} className="absolute inset-0 text-line-strong" aria-hidden>
            <path d={lines} stroke="currentColor" strokeWidth={0.5} />
            <rect x={margin * u} y={margin * u} width={inner} height={inner} fill="none" className="stroke-ink-soft" strokeDasharray="4 3" />
            {grid.keys && (
              <g fill="none" className="stroke-brand">
                <circle cx={SIDE / 2} cy={SIDE / 2} r={inner / 2} />
                <rect x={(margin + 1) * u} y={(margin + 1) * u} width={Math.max(0, inner - 2 * u)} height={Math.max(0, inner - 2 * u)} />
                <path d={`M0 0L${SIDE} ${SIDE}M${SIDE} 0L0 ${SIDE}`} strokeOpacity={0.4} />
              </g>
            )}
          </svg>
          <div className="relative grid h-full w-full place-items-center"><Art svg={svg} src={src} size={SIDE} /></div>
        </div>
        <ul className="flex flex-wrap items-end gap-4">
          {GRID_SIZES.map((s) => (
            <li key={s} className="flex flex-col items-center gap-1">
              <span className={grid.touch ? "grid min-h-11 min-w-11 place-items-center rounded-md border border-dashed border-brand" : ""}>
                <Art svg={svg} src={src} size={s} />
              </span>
              <span className="text-xs text-ink-soft">{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
