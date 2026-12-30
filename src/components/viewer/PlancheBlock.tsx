import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { ReadOnlyBlock, type Block } from "@/components/viewer/ReadOnlyBlock";
import { isBlockEmpty, safeUrl } from "@/lib/blocks";
import { generateTints, hexToRgb, readableOn } from "@/lib/color-utils";
import { loadFont } from "@/lib/fonts";
import { cn } from "@/lib/utils";

interface Swatch { name: string; hex: string }
const toSwatch = (c: any): Swatch => (typeof c === "string" ? { name: "", hex: c } : { name: c?.name ?? "", hex: c?.hex ?? "" });

/** Palette en grands aplats : le code se copie d'un clic. */
function Colors({ colors, tints }: { colors: Swatch[]; tints: boolean }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex.toUpperCase());
      setCopied(hex);
      window.setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1500);
    } catch {
      /* presse-papiers indisponible : le code reste affiché */
    }
  };
  const few = colors.length <= 4;
  return (
    <div>
      <ul className={cn("grid grid-cols-2 gap-2", few ? "md:grid-flow-col md:auto-cols-fr md:grid-cols-none" : "md:grid-cols-4")}>
        {colors.map((c, i) => {
          const { r, g, b } = hexToRgb(c.hex);
          return (
            <li key={`${c.hex}-${i}`} className="min-w-0">
              <button
                type="button"
                onClick={() => copy(c.hex)}
                aria-label={`Copier le code ${c.hex.toUpperCase()}${c.name ? ` de ${c.name}` : ""}`}
                className={cn("flex w-full flex-col justify-between rounded-xl border border-line p-4 text-left", few ? "h-44 md:h-[42vh]" : "h-40 md:h-[24vh]")}
                style={{ background: c.hex, color: readableOn(c.hex) }}
              >
                <span className="flex w-full items-start justify-between gap-2">
                  <span className="min-w-0 break-words text-body font-semibold">{c.name}</span>
                  {copied === c.hex ? <Check className="h-4 w-4 shrink-0" aria-hidden /> : <Copy className="h-4 w-4 shrink-0" aria-hidden />}
                </span>
                <span className="font-mono text-small">
                  {copied === c.hex ? "Copié" : c.hex.toUpperCase()}
                  <span className="block">{r} {g} {b}</span>
                </span>
              </button>
              {tints && (
                <span className="mt-2 flex overflow-hidden rounded-md" aria-hidden>
                  {generateTints(c.hex).map((t) => <span key={t.step} className="h-3 flex-1" style={{ background: t.hex }} />)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">{copied ? `Code ${copied} copié` : ""}</span>
    </div>
  );
}

function Typeface({ family = "", role, sample, url }: { family?: string; role?: string; sample?: string; url?: string }) {
  useEffect(() => { loadFont(family); }, [family]);
  const link = safeUrl(url);
  const stack = { fontFamily: `'${family.replace(/['"\\;]/g, "")}', sans-serif` };
  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
        <span className="text-body font-semibold text-ink">{family}</span>
        {role && <span className="text-small text-ink-soft">{role}</span>}
      </p>
      <p className="mt-5 break-words text-4xl font-bold leading-[1.05] text-ink md:text-6xl" style={stack}>{sample || "Voix ambiguë d'un cœur"}</p>
      <p className="mt-5 break-words text-lg leading-relaxed text-ink md:text-xl" style={stack}>
        ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz éèêàçœ 0123456789
      </p>
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex min-h-11 items-center text-small font-medium text-brand-ink hover:underline">
          Télécharger la police
        </a>
      )}
    </div>
  );
}

/** Version « lecture à distance » d'un bloc. Un type sans version dédiée garde son rendu habituel. */
export function PlancheBlock({ block, alone }: { block: Block; alone: boolean }) {
  if (isBlockEmpty(block)) return null;
  const c = block.content ?? {};
  if ((block.block_type === "colors_pro" && !c.showDataviz) || block.block_type === "color_swatch") {
    return <Colors colors={c.colors.map(toSwatch)} tints={block.block_type === "colors_pro" && c.showTints !== false} />;
  }
  // Fichiers, styles, duo ou images : la planche montre le bloc complet, pas le seul spécimen.
  if (block.block_type === "typography" && !c.files?.length && !c.styles?.length && !c.images?.length && !c.pair) return <Typeface {...c} />;
  if (block.block_type === "image") {
    return (
      <figure>
        <img src={c.url} alt={c.caption || ""} className={cn("mx-auto w-auto max-w-full rounded-xl object-contain", alone ? "md:max-h-[78vh]" : "md:max-h-[56vh]")} />
        {c.caption && <figcaption className="mt-3 text-small text-ink-soft">{c.caption}</figcaption>}
      </figure>
    );
  }
  if (block.block_type === "text") {
    return <div className="md:[&_.rich]:!text-xl md:[&_.rich]:!leading-relaxed"><ReadOnlyBlock block={block} /></div>;
  }
  return <ReadOnlyBlock block={block} />;
}
