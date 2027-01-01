import { useState } from "react";
import { Copy, Wand2 } from "lucide-react";
import { bestText, CONTRAST_TARGETS, getContrastRatio, getWcagLevel, shadeFor } from "@/lib/color-utils";

const french = (n: number) => n.toFixed(1).replace(".", ",");

interface Props {
  hex: string;
  palette: string[];
  onCopy: (hex: string) => void;
}

/** Un clic : le meilleur texte sur la teinte, puis la teinte à utiliser en texte pour chaque niveau. */
const ContrastFinder = ({ hex, palette, onCopy }: Props) => {
  const [shown, setShown] = useState(false);
  const best = bestText(hex, palette);
  const level = getWcagLevel(best.ratio);
  const name = best.ratio >= 4.5 ? level : best.ratio >= 3 ? "AA grands titres" : "Insuffisant";

  return (
    <div className="space-y-3">
      <button type="button" className="action-link" aria-expanded={shown} onClick={() => setShown(!shown)}>
        <Wand2 className="h-4 w-4" aria-hidden /> {shown ? "Masquer" : "Meilleur contraste"}
      </button>
      {shown && (
        <>
          <div className="rounded-lg border border-line p-4" style={{ background: hex, color: best.hex }}>
            <p className="text-heading font-bold">Texte {best.hex} sur {hex}</p>
            <p className="text-sm">{french(best.ratio)}:1 · {name}</p>
          </div>
          <ul className="divide-y divide-line">
            {CONTRAST_TARGETS.map((t) => (
              <li key={t.level} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                <span className="w-36 shrink-0 text-small">
                  <span className="block font-semibold text-foreground">{t.level}</span>
                  <span className="text-xs text-muted-foreground">{french(t.ratio)}:1, {t.use}</span>
                </span>
                {["#FFFFFF", "#1A1A18"].map((background) => {
                  const shade = shadeFor(hex, background, t.ratio);
                  const on = background === "#FFFFFF" ? "sur blanc" : "sur noir";
                  return shade ? (
                    <button
                      key={background}
                      type="button"
                      onClick={() => onCopy(shade)}
                      aria-label={`Copier ${shade}, ${t.level} ${on}`}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 font-mono text-xs"
                      style={{ background, color: shade }}
                    >
                      <span className="text-sm font-bold">Aa</span> {shade} · {french(getContrastRatio(shade, background))}:1 <Copy className="h-3 w-3" aria-hidden />
                    </button>
                  ) : null;
                })}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default ContrastFinder;
