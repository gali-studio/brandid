import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, Copy, Pause, Play, X } from "lucide-react";
import { PREVIEW_BRANDS, PREVIEW_SECTIONS, type PreviewBrand } from "@/data/previewBrands";
import { getContrastRatio, hexToRgb, readableOn } from "@/lib/color-utils";
import { cn } from "@/lib/utils";

const STEP_MS = 5500;
const START = PREVIEW_SECTIONS.findIndex((s) => s.id === "couleurs");

const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const Mark = ({ brand, color, className }: { brand: PreviewBrand; color: string; className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden><path d={brand.mark} fill={color} /></svg>
);

const Lockup = ({ brand, bg, fg, mark }: { brand: PreviewBrand; bg: string; fg: string; mark: string }) => (
  <div className="flex h-28 items-center justify-center gap-2.5 rounded-xl border border-line px-3" style={{ background: bg }}>
    <Mark brand={brand} color={mark} className="h-9 w-9 shrink-0" />
    <span className="text-small font-bold leading-tight" style={{ color: fg, fontFamily: brand.type.title.stack }}>{brand.name}</span>
  </div>
);

const Traits = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-2">
    {items.map((t) => <li key={t} className="rounded-full bg-inset px-3 py-1 text-xs font-semibold text-ink">{t}</li>)}
  </ul>
);

function Panel({ brand, section }: { brand: PreviewBrand; section: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const [main, second, light] = brand.colors.map((c) => c.hex);
  const bg = brand.colors[brand.pair.bg];
  const fg = brand.colors[brand.pair.fg];

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      window.setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1500);
    } catch {
      /* presse-papiers indisponible : le code reste lisible à l'écran */
    }
  };

  if (section === "identite")
    return (
      <div className="space-y-4">
        <p className="rounded-xl p-5 text-heading font-bold" style={{ background: main, color: readableOn(main), fontFamily: brand.type.title.stack }}>
          {brand.identity.tagline}
        </p>
        <p className="text-body text-ink">{brand.identity.summary}</p>
        <Traits items={brand.identity.pillars} />
      </div>
    );

  if (section === "logo")
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Lockup brand={brand} bg={light} fg={main} mark={main} />
          <Lockup brand={brand} bg={main} fg={readableOn(main)} mark={second} />
        </div>
        <p className="text-small text-ink"><span className="font-semibold">Zone de protection : </span>{brand.logo.clearspace}</p>
        <ul className="space-y-1.5 text-small text-ink-soft">
          {brand.logo.donts.map((d) => (
            <li key={d} className="flex items-start gap-2">
              <X className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />
              <span><span className="sr-only">À éviter : </span>{d}</span>
            </li>
          ))}
        </ul>
      </div>
    );

  if (section === "couleurs")
    return (
      <div className="space-y-4">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-2">
          {brand.colors.map((c) => {
            const { r, g, b } = hexToRgb(c.hex);
            return (
              <li key={c.hex}>
                <button type="button" onClick={() => copy(c.hex)} aria-label={`Copier le code ${c.hex} de ${c.name}`} className="group block w-full rounded-xl text-left">
                  <span className="flex h-16 items-end justify-end rounded-xl border border-line p-2 sm:h-24" style={{ background: c.hex, color: readableOn(c.hex) }}>
                    {copied === c.hex ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4 opacity-70 group-hover:opacity-100" aria-hidden />}
                  </span>
                  <span className="mt-2 block truncate text-xs font-semibold text-ink">{c.name}</span>
                  <span className="block font-mono text-xs text-ink-soft">{copied === c.hex ? "Copié" : c.hex}</span>
                  <span className="block font-mono text-xs text-ink-soft">{r} {g} {b}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <span role="status" className="sr-only">{copied ? `Code ${copied} copié` : ""}</span>
        <div className="rounded-xl p-4" style={{ background: bg.hex, color: fg.hex }}>
          <p className="text-heading font-bold" style={{ fontFamily: brand.type.title.stack }}>Aa Bb Cc</p>
          <p className="mt-1 text-small">
            {fg.name} sur {bg.name} : contraste {getContrastRatio(fg.hex, bg.hex).toFixed(1).replace(".", ",")}:1
          </p>
        </div>
      </div>
    );

  if (section === "typographie")
    return (
      <div className="space-y-5">
        {[{ role: "Titres", ...brand.type.title, big: true }, { role: "Textes", ...brand.type.text, big: false }].map((t) => (
          <div key={t.role} className="border-t border-line pt-4 first:border-0 first:pt-0">
            <p className="flex justify-between gap-3 text-xs text-ink-soft"><span className="font-semibold text-ink">{t.name}</span>{t.role}</p>
            <p className={cn("mt-2 text-ink", t.big ? "text-3xl font-bold leading-tight" : "text-base leading-relaxed")} style={{ fontFamily: t.stack }}>{t.sample}</p>
          </div>
        ))}
      </div>
    );

  return (
    <div className="space-y-4">
      <Traits items={brand.voice.traits} />
      <div className="rounded-xl border border-success/20 bg-success-soft p-4">
        <p className="flex items-center gap-1.5 text-small font-semibold text-success"><Check className="h-4 w-4" aria-hidden /> À privilégier</p>
        <p className="mt-1.5 text-body text-ink">{brand.voice.do}</p>
      </div>
      <div className="rounded-xl border border-danger/30 bg-danger-soft p-4">
        <p className="flex items-center gap-1.5 text-small font-semibold text-danger"><X className="h-4 w-4" aria-hidden /> À éviter</p>
        <p className="mt-1.5 text-body text-ink">{brand.voice.dont}</p>
      </div>
    </div>
  );
}

/** Aperçu d'un brand book publié : trois marques fictives, cinq sections qui défilent. */
const BrandBookPreview = () => {
  const [brandIdx, setBrandIdx] = useState(0);
  const [index, setIndex] = useState(START);
  const [playing, setPlaying] = useState(() => !reducedMotion());
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);

  const brand = PREVIEW_BRANDS[brandIdx];
  const section = PREVIEW_SECTIONS[index];
  const running = playing && !held && visible;

  // Rien ne bouge hors de l'écran.
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const o = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    o.observe(root.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % PREVIEW_SECTIONS.length), STEP_MS);
    return () => window.clearTimeout(t);
  }, [running, index, brandIdx]);

  // Sur téléphone, l'onglet actif reste visible dans sa barre, sans faire bouger la page.
  useEffect(() => {
    const bar = tabs.current;
    const tab = bar?.children[index] as HTMLElement | undefined;
    if (!bar || !tab || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
  }, [index]);

  const choose = (i: number) => {
    setIndex(i);
    setPlaying(false); // le visiteur prend la main : on ne le presse plus
  };

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + PREVIEW_SECTIONS.length) % PREVIEW_SECTIONS.length;
    choose(next);
    (tabs.current?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <figure ref={root} className="min-w-0">
      <div className="mb-3 flex flex-wrap gap-1 sm:gap-2" role="group" aria-label="Choisir une marque d'exemple">
        {PREVIEW_BRANDS.map((b, i) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={i === brandIdx}
            onClick={() => setBrandIdx(i)}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-small transition-colors sm:gap-2 sm:px-4 md:min-h-10",
              i === brandIdx ? "border border-line-strong bg-white font-semibold text-ink" : "text-ink-soft hover:bg-inset hover:text-ink",
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.colors[0].hex }} aria-hidden />
            {b.sector}
          </button>
        ))}
      </div>

      <div
        className="brandbook-voice overflow-hidden rounded-card border border-line bg-white shadow-card"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div className="flex items-center gap-3 border-b border-line py-2 pl-4 pr-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md" style={{ background: brand.colors[0].hex }}>
            <Mark brand={brand} color={brand.colors[1].hex} className="h-4 w-4" />
          </span>
          <span className="truncate text-small font-semibold text-ink">{brand.name}</span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Arrêter le défilement" : "Reprendre le défilement"}
            className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-inset hover:text-ink"
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row">
          <div
            ref={tabs}
            role="tablist"
            aria-label="Sections du brand book"
            onKeyDown={onKey}
            className="relative flex shrink-0 gap-1 overflow-x-auto border-b border-line p-2 sm:w-40 sm:flex-col sm:border-b-0 sm:border-r sm:p-3"
          >
            {PREVIEW_SECTIONS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                id={`apercu-${s.id}`}
                aria-selected={i === index}
                aria-controls="apercu-panneau"
                tabIndex={i === index ? 0 : -1}
                onClick={() => choose(i)}
                className={cn(
                  "relative min-h-11 shrink-0 overflow-hidden whitespace-nowrap rounded-md px-3 text-left text-small transition-colors",
                  i === index ? "bg-inset font-semibold text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {s.label}
                {i === index && running && (
                  <span
                    key={`${brand.id}-${index}`}
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-[apercu-avance_linear_forwards]"
                    style={{ background: brand.colors[0].hex, animationDuration: `${STEP_MS}ms` }}
                    aria-hidden
                  />
                )}
              </button>
            ))}
          </div>

          <div id="apercu-panneau" role="tabpanel" aria-labelledby={`apercu-${section.id}`} className="min-h-[440px] min-w-0 flex-1 p-5 sm:min-h-[368px]">
            <h2 className="mb-4 text-heading font-bold text-ink">{section.label}</h2>
            <Panel key={brand.id} brand={brand} section={section.id} />
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-ink-soft">Exemples illustratifs, marques fictives.</figcaption>
    </figure>
  );
};

export default BrandBookPreview;
