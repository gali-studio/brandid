import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useChapterKeys } from "@/hooks/useChapterKeys";
import ChapterKeyHint from "@/components/viewer/ChapterKeyHint";
import PrintFooter from "@/components/viewer/PrintFooter";
import { ChevronDown, ChevronUp, List, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PlancheBlock } from "@/components/viewer/PlancheBlock";
import type { Section } from "@/components/viewer/ReadOnlyBlock";
import { groupImages, isBlockEmpty } from "@/lib/blocks";
import { readableOn } from "@/lib/color-utils";
import { useBrandFont } from "@/lib/brandFont";
import { cn } from "@/lib/utils";

export interface PlancheChapter { id: string; title: string; sections: Pick<Section, "id" | "title" | "blocks">[] }

interface Props {
  name: string;
  description?: string | null;
  color: string;
  /** Déjà filtrés : seulement ce qui est rempli. */
  chapters: PlancheChapter[];
  /** Boutons de la barre du haut (thème, plein écran, fermeture). */
  actions?: ReactNode;
  signature?: ReactNode;
  /** Met le numéro de la planche dans l'adresse, pour partager un écran précis. */
  hash?: boolean;
  fallback?: (section: any) => ReactNode;
  /** Inscrit en pied de page du PDF. */
  downloadedBy?: string | null;
}

const PINNED = "brandid_planches_menu";
const readPinned = () => { try { return localStorage.getItem(PINNED) === "fixe"; } catch { return false; } };

const behavior = (): ScrollBehavior => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** Une section par écran. L'accroche est celle du navigateur : le défilement n'est jamais confisqué. */
const PlanchesView = ({ name, description, color, chapters, actions, signature, hash = false, fallback, downloadedBy }: Props) => {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState(false);
  const ink = readableOn(color);
  const font = useBrandFont(chapters);

  // Le menu latéral se range tout seul ; il revient au survol ou au clavier, ou reste si on le fixe.
  const side = useRef<HTMLElement>(null);
  const [pinned, setPinned] = useState(readPinned);
  const [open, setOpen] = useState(true);
  const wide = pinned || open;
  useEffect(() => {
    const t = setTimeout(() => { if (!side.current?.matches(":hover, :focus-within")) setOpen(false); }, 2500);
    return () => clearTimeout(t);
  }, []);
  const togglePin = () => {
    setPinned(!pinned);
    setOpen(!pinned);
    try { localStorage.setItem(PINNED, pinned ? "auto" : "fixe"); } catch { /* ignore */ }
  };

  const plates = useMemo(
    () => chapters.flatMap((c) => c.sections.map((s, i) => ({ section: s, chapter: c.title, rank: i + 1, of: c.sections.length }))),
    [chapters],
  );
  const total = plates.length + 1; // la couverture porte le numéro 0

  const go = useCallback((i: number, how: ScrollBehavior = behavior()) => {
    const target = Math.max(0, Math.min(i, total - 1));
    box.current?.querySelector(`[data-planche="${target}"]`)?.scrollIntoView({ behavior: how, block: "start" });
    setMenu(false);
  }, [total]);

  // Planche à l'écran : la dernière dont le haut a passé le tiers de la hauteur. Vaut aussi pour les planches plus hautes que l'écran.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = el.getBoundingClientRect().top + el.clientHeight / 3;
      let current = 0;
      el.querySelectorAll<HTMLElement>("[data-planche]").forEach((p) => {
        if (p.getBoundingClientRect().top <= line) current = Number(p.dataset.planche);
      });
      if (el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2) current = total - 1;
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => { el.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [total]);

  useEffect(() => {
    if (!hash) return;
    const n = Number(window.location.hash.slice(1));
    if (n > 0) go(n, "auto");
  }, [hash, go]);

  const first = useRef(true);
  useEffect(() => {
    if (!hash) return;
    if (first.current) { first.current = false; return; }
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}${active ? `#${active}` : ""}`);
  }, [active, hash]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (menu || e.metaKey || e.ctrlKey || e.altKey || t?.closest?.("input, textarea, select, video, audio, [contenteditable=true]")) return;
      const step: Record<string, number> = { ArrowRight: active + 1, PageDown: active + 1, ArrowLeft: active - 1, PageUp: active - 1, Home: 0, End: total - 1 };
      if (!(e.key in step)) return;
      e.preventDefault();
      go(step[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, go, menu, total]);

  /** Numéro de la première planche d'un chapitre (la couverture est la 0). */
  const firstPlate = (chapterId: string) => 1 + plates.findIndex((pl) => pl.section.id === chapters.find((c) => c.id === chapterId)?.sections[0]?.id);
  const typed = useChapterKeys(chapters.length, (i) => go(firstPlate(chapters[i].id)));

  const item = (i: number, label: string, dark: boolean) => (
    <button
      type="button"
      onClick={() => go(i)}
      aria-current={active === i ? "true" : undefined}
      className={cn(
        "flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left text-small transition-colors md:min-h-8",
        dark
          ? active === i ? "font-semibold text-white" : "text-white/70 hover:text-white"
          : active === i ? "bg-inset font-semibold text-ink" : "text-ink-soft hover:text-ink",
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full bg-current transition-transform", active === i && "scale-[1.7]")} aria-hidden />
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );

  const summary = (dark: boolean) => {
    let n = 0;
    return (
      <nav aria-label="Sommaire" className="space-y-4">
        {item(0, "Couverture", dark)}
        {chapters.map((c) => (
          <div key={c.id}>
            <button type="button" onClick={() => go(firstPlate(c.id))} className={cn("flex min-h-11 w-full items-center rounded-md px-2 text-left text-xs font-semibold md:min-h-8", dark ? "text-white/70 hover:text-white" : "text-ink-soft hover:text-ink")}>{c.title}</button>
            <ul>{c.sections.map((s) => { n += 1; return <li key={s.id}>{item(n, s.title, dark)}</li>; })}</ul>
          </div>
        ))}
      </nav>
    );
  };

  const arrow = "flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-30";

  return (
    <div className="print-flow brandbook-voice viewer-themed flex h-[100dvh] flex-col overflow-hidden md:flex-row">
      {/* Impression et PDF : une planche par page, en paysage. */}
      <style>{"@page{size:A4 landscape;margin:0}"}</style>
      <ChapterKeyHint typed={typed} />
      {/* La place réservée ne change que si le menu est fixé : au survol il passe par-dessus, la planche ne bouge pas. */}
      <div className={cn("no-print relative z-30 hidden shrink-0 md:block", pinned ? "w-60" : "w-14")}>
        <aside
          ref={side}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true); }}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false); }}
          onFocus={() => setOpen(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
          className={cn("absolute inset-y-0 left-0 flex flex-col overflow-hidden border-r border-white/10 bg-night text-white", wide ? "w-60" : "w-14", wide && !pinned && "shadow-float")}
        >
          <div className="flex min-h-14 items-center gap-1 px-1.5">
            <button type="button" className={cn(arrow, "shrink-0")} onClick={togglePin} aria-pressed={pinned} aria-label={pinned ? "Réduire le menu" : "Garder le menu ouvert"} title={pinned ? "Réduire le menu" : "Garder le menu ouvert"}>
              {pinned ? <PanelLeftClose className="h-5 w-5" aria-hidden /> : <PanelLeftOpen className="h-5 w-5" aria-hidden />}
            </button>
            {wide && <p className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</p>}
          </div>
          {wide ? (
            <>
              {actions && <div className="flex items-center justify-between px-3">{actions}</div>}
              <div className="flex-1 overflow-y-auto px-3 py-4">{summary(true)}</div>
              <div className="flex items-center justify-between px-3 pb-2">
                <p className="px-2 text-small tabular-nums text-white/80" aria-live="polite">{active + 1} sur {total}</p>
                <div className="flex">
                  <button type="button" className={arrow} onClick={() => go(active - 1)} disabled={active === 0} aria-label="Planche précédente"><ChevronUp className="h-5 w-5" aria-hidden /></button>
                  <button type="button" className={arrow} onClick={() => go(active + 1)} disabled={active === total - 1} aria-label="Planche suivante"><ChevronDown className="h-5 w-5" aria-hidden /></button>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-auto pb-4 text-center text-xs tabular-nums text-white/80">{active + 1}/{total}</p>
          )}
        </aside>
      </div>

      <header className="no-print flex h-14 shrink-0 items-center gap-2 bg-night pl-4 pr-2 text-white md:hidden">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</p>
        {actions}
      </header>

      <main ref={box} tabIndex={-1} style={font} className="print-flow relative min-h-0 flex-1 overflow-y-auto outline-none md:snap-y md:snap-proximity">
        <section data-planche={0} className="flex min-h-[62dvh] flex-col justify-end p-6 md:min-h-[100dvh] md:snap-start md:p-14 lg:p-20" style={{ background: color, color: ink }}>
          <h1 className="max-w-[14ch] break-words text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] md:text-7xl lg:text-8xl">{name}</h1>
          {description && <p className="mt-6 max-w-xl text-lg">{description}</p>}
        </section>

        {plates.map(({ section, chapter, rank, of }, i) => {
          const blocks = section.blocks.filter((b) => !isBlockEmpty(b));
          const visual = blocks.length === 1 && blocks[0].block_type === "image";
          return (
            <section
              key={section.id}
              data-planche={i + 1}
              className={cn(
                "viewer-card border-b border-line p-6 pb-10 md:min-h-[100dvh] md:snap-start md:p-14",
                visual ? "flex flex-col gap-6 md:justify-center" : "grid content-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:content-center lg:gap-14",
              )}
            >
              <div className={visual ? "flex flex-wrap items-baseline gap-x-4 gap-y-1" : undefined}>
                <p className="text-small text-ink-soft">{chapter}{of > 1 ? ` ${rank}/${of}` : ""}</p>
                <h2 className={cn("hyphens-auto break-words font-extrabold tracking-[-0.02em]", visual ? "text-2xl" : "mt-2 text-4xl leading-none lg:text-[clamp(1.75rem,2.8vw,3.25rem)]")}>{section.title}</h2>
              </div>
              <div className="min-w-0 space-y-8">
                {blocks.length > 0
                  ? groupImages(blocks).map((run) =>
                      run.length === 1 ? (
                        <PlancheBlock key={run[0].id} block={run[0]} alone={visual} />
                      ) : (
                        // Des images qui se suivent se rangent en grille : sinon la section s'étire sur des écrans.
                        <div key={run[0].id} className="grid items-end gap-6 sm:grid-cols-2 xl:grid-cols-3">
                          {run.map((b) => <PlancheBlock key={b.id} block={b} alone={false} />)}
                        </div>
                      ),
                    )
                  : fallback?.(section)}
              </div>
            </section>
          );
        })}
        {plates.length === 0 && <p className="viewer-card px-6 py-24 text-center text-sm text-ink-soft">Ce brand book est en préparation. Revenez bientôt.</p>}
        <PrintFooter title={name} chapters={chapters} by={downloadedBy} />
        {signature && <div className="no-print flex justify-center pb-24 pt-4 md:pb-4">{signature}</div>}
      </main>

      {plates.length > 0 && (
        <button
          type="button"
          onClick={() => setMenu(true)}
          className="no-print fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-night px-6 text-sm font-semibold text-white shadow-float md:hidden"
        >
          <List className="h-4 w-4" aria-hidden /> Sommaire
        </button>
      )}
      <Dialog open={menu} onOpenChange={setMenu}>
        <DialogContent className="viewer-card z-[10001] max-h-[85dvh] overflow-y-auto">
          <DialogHeader className="text-left">
            <DialogTitle>Sommaire</DialogTitle>
            <DialogDescription className="sr-only">Planches de {name}</DialogDescription>
          </DialogHeader>
          {summary(false)}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PlanchesView;
