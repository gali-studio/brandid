import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ReadOnlyBlock, type Block } from "@/components/viewer/ReadOnlyBlock";
import { isBlockEmpty } from "@/lib/blocks";
import type { ChapterWithSections } from "./SectionContent";

interface PresentationModeProps {
  chapters: ChapterWithSections[];
  primaryColor: string;
  projectName: string;
  onClose: () => void;
}

const iconBtn =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30";

/** Présentation plein écran : une section remplie par vue, telle que le client la verra. */
const PresentationMode = ({ chapters, primaryColor, projectName, onClose }: PresentationModeProps) => {
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const ids = chapters.flatMap((c) => c.sections.map((s) => s.id));
    if (ids.length === 0) return setBlocks([]);
    let live = true;
    (supabase as any)
      .from("section_blocks")
      .select("id, section_id, block_type, position, content")
      .in("section_id", ids)
      .order("position")
      .then(({ data }: { data: Block[] | null }) => live && setBlocks(data ?? []));
    return () => {
      live = false;
    };
  }, [chapters]);

  const slides = useMemo(
    () =>
      chapters.flatMap((c) =>
        c.sections
          .map((s) => ({
            id: s.id,
            chapter: c.title,
            title: s.title,
            blocks: (blocks ?? []).filter((b) => b.section_id === s.id && !isBlockEmpty(b)),
          }))
          .filter((s) => s.blocks.length > 0),
      ),
    [chapters, blocks],
  );
  const total = slides.length;
  const go = useCallback((step: number) => setIdx((i) => Math.max(0, Math.min(i + step, total - 1))), [total]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === "PageDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
      else if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, go, toggleFullscreen]);

  const slide = slides[idx];

  return (
    <div role="dialog" aria-modal="true" aria-label={`Présentation de ${projectName}`} className="brandbook-voice fixed inset-0 z-[9999] flex flex-col bg-page">
      <header className="flex h-14 shrink-0 items-center gap-3 bg-night pl-4 pr-2 text-white">
        <span className="h-6 w-6 shrink-0 rounded-md" style={{ background: primaryColor }} aria-hidden />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{projectName}</p>
        <button type="button" onClick={toggleFullscreen} className={`${iconBtn} hidden md:flex`} aria-label="Plein écran (F)">
          <Maximize2 className="h-4 w-4" aria-hidden />
        </button>
        <button type="button" onClick={onClose} className={iconBtn} aria-label="Quitter la présentation">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </header>

      <main key={slide?.id} className="flex-1 overflow-y-auto">
        {blocks === null ? (
          <p className="p-10 text-center text-sm text-ink-soft">Préparation de la présentation…</p>
        ) : !slide ? (
          <div className="mx-auto max-w-md px-6 py-24 text-center">
            <h2 className="text-heading font-bold text-ink">Rien à présenter pour l'instant</h2>
            <p className="mt-2 text-sm text-ink-soft">Remplissez au moins une section, puis relancez la présentation.</p>
            <button type="button" onClick={onClose} className="btn-black mt-6">Revenir au brand book</button>
          </div>
        ) : (
          <article className="mx-auto max-w-4xl px-4 py-8 md:px-10 md:py-14">
            <p className="text-small font-medium text-ink-soft">{slide.chapter}</p>
            <h2 className="mt-1 text-3xl font-bold text-ink md:text-5xl">{slide.title}</h2>
            <div className="mt-8 space-y-6 md:mt-10">
              {slide.blocks.map((b) => <ReadOnlyBlock key={b.id} block={b} />)}
            </div>
          </article>
        )}
      </main>

      {total > 0 && (
        <footer className="flex h-14 shrink-0 items-center justify-between bg-night px-2 text-white">
          <button type="button" onClick={() => go(-1)} disabled={idx === 0} className={iconBtn} aria-label="Section précédente">
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <p className="text-small tabular-nums text-white/80" aria-live="polite">{idx + 1} sur {total}</p>
          <button type="button" onClick={() => go(1)} disabled={idx === total - 1} className={iconBtn} aria-label="Section suivante">
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </footer>
      )}
    </div>
  );
};

export default PresentationMode;
