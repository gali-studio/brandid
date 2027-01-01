import { useState } from "react";
import { getContrastRatio } from "@/lib/color-utils";
import { simulateVision, VISIONS } from "@/lib/color-tools";
import type { ProColor } from "@/components/blocks/ColorBlockPro";

/** Quelles couleurs de la palette se lisent l'une sur l'autre. */
export function ContrastMatrix({ colors }: { colors: ProColor[] }) {
  const palette = colors.some((c) => c.hex.toUpperCase() === "#FFFFFF") ? colors : [...colors, { name: "Blanc", hex: "#FFFFFF" }];
  return (
    <div className="space-y-2 rounded-xl bg-card p-4">
      <p className="text-xs font-bold text-foreground">Paires lisibles de la palette</p>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1 text-xs">
          <thead>
            <tr>
              <th scope="col" className="text-left font-medium text-muted-foreground">Texte / fond</th>
              {palette.map((bg, i) => (
                <th key={i} scope="col"><span className="block h-6 w-11 rounded-md border border-line" style={{ background: bg.hex }} title={bg.name} /><span className="sr-only">{bg.name}</span></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {palette.map((fg, i) => (
              <tr key={i}>
                <th scope="row" className="pr-2 text-left font-medium text-foreground">
                  <span className="mr-1 inline-block h-3 w-3 rounded-sm border border-line align-middle" style={{ background: fg.hex }} />{fg.name}
                </th>
                {palette.map((bg, j) => {
                  const ratio = getContrastRatio(fg.hex, bg.hex);
                  return ratio >= 4.5 ? (
                    <td key={j} className="h-9 min-w-11 rounded-md border border-line text-center" style={{ background: bg.hex, color: fg.hex }}>{ratio.toFixed(1).replace(".", ",")}</td>
                  ) : (
                    <td key={j} className="h-9 min-w-11 rounded-md bg-secondary text-center text-muted-foreground" aria-label="Insuffisant">–</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Case chiffrée : 4,5:1 ou plus, lisible pour un texte courant.</p>
    </div>
  );
}

/** Outil de travail : la palette telle que la voient les personnes daltoniennes. */
export function VisionPreview({ colors }: { colors: ProColor[] }) {
  const [open, setOpen] = useState(false);
  const row = (label: string, hexes: string[]) => (
    <div key={label}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="flex gap-1">{hexes.map((hex, i) => <span key={i} className="h-8 flex-1 rounded-md border border-line" style={{ background: hex }} title={colors[i].name} />)}</div>
    </div>
  );
  return (
    <div className="space-y-2 rounded-xl bg-card p-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 text-xs font-bold text-foreground underline underline-offset-2">
        Vue par les daltoniens
      </button>
      {open && (
        <div className="space-y-2">
          {row("Vision habituelle", colors.map((c) => c.hex))}
          {VISIONS.map((v) => row(v.label, colors.map((c) => simulateVision(c.hex, v.id))))}
          <p className="text-xs text-muted-foreground">Simulation indicative. Ne transmettez jamais une information par la couleur seule.</p>
        </div>
      )}
    </div>
  );
}
