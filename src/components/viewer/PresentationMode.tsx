import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Block } from "@/components/viewer/ReadOnlyBlock";
import PlanchesView, { type PlancheChapter } from "@/components/viewer/PlanchesView";
import { isBlockEmpty } from "@/lib/blocks";
import { safeBrandColor } from "@/lib/color-utils";
import ThemeToggle from "@/components/viewer/ThemeToggle";
import type { ViewerTheme } from "@/hooks/useViewerTheme";
import type { ChapterWithSections } from "./SectionContent";

interface PresentationModeProps {
  chapters: ChapterWithSections[];
  primaryColor: string;
  projectName: string;
  description?: string | null;
  /** Ouvre l'impression (ou « Enregistrer en PDF ») dès que tout est affiché, puis se referme. */
  print?: boolean;
  onClose: () => void;
  theme: ViewerTheme;
  /** Inscrit en pied de page du PDF. */
  downloadedBy?: string | null;
  onThemeChange: (next: ViewerTheme) => void;
}

const iconBtn =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30";

/** Présentation plein écran : le rendu « Planches », avec les seules sections remplies. */
const PresentationMode = ({ chapters, primaryColor, projectName, description, print, onClose, theme, onThemeChange, downloadedBy }: PresentationModeProps) => {
  const [blocks, setBlocks] = useState<Block[] | null>(null);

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

  // La présentation montre ce que le client verra : les sections remplies, une par écran.
  const plates = useMemo<PlancheChapter[]>(
    () =>
      chapters
        .map((c) => ({
          id: c.id,
          title: c.title,
          sections: c.sections
            .map((s) => ({ id: s.id, title: s.title, blocks: (blocks ?? []).filter((b) => b.section_id === s.id && !isBlockEmpty(b)) }))
            .filter((s) => s.blocks.length > 0),
        }))
        .filter((c) => c.sections.length > 0),
    [chapters, blocks],
  );

  const ready = print && plates.length > 0;
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!ready) return;
    let live = true;
    const done = () => close.current();
    window.addEventListener("afterprint", done);
    const images = [...document.querySelectorAll<HTMLImageElement>(".print-overlay img")].map((img) => {
      img.loading = "eager";
      return img.decode().catch(() => {});
    });
    // Une image trop lente ne bloque pas l'impression.
    const limit = new Promise((resolve) => setTimeout(resolve, 8000));
    Promise.race([Promise.all([document.fonts?.ready, ...images]), limit]).then(() => live && window.print());
    return () => {
      live = false;
      window.removeEventListener("afterprint", done);
    };
  }, [ready]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  // Le focus reste dans la présentation : sinon le clavier agit sur la page cachée, menu compris.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const keep = (e: FocusEvent) => {
      const target = e.target as Element;
      if (!root.current?.contains(target) && !target.closest?.('[role="dialog"], [role="menu"]')) root.current?.focus();
    };
    document.addEventListener("focusin", keep);
    root.current?.focus();
    return () => document.removeEventListener("focusin", keep);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector('[role="dialog"][data-state="open"]')) return;
      if (e.key === "Escape") onClose();
      else if (e.key.toLowerCase() === "f" && !e.metaKey && !e.ctrlKey) toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, toggleFullscreen]);

  const actions = (
    <>
      <ThemeToggle theme={theme} onChange={onThemeChange} />
      <span className="flex">
      <button type="button" onClick={toggleFullscreen} className={`${iconBtn} hidden md:flex`} aria-label="Plein écran (F)">
        <Maximize2 className="h-4 w-4" aria-hidden />
      </button>
      <button type="button" onClick={onClose} className={iconBtn} aria-label="Quitter la présentation">
        <X className="h-5 w-5" aria-hidden />
      </button>
      </span>
    </>
  );

  return (
    <div ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Présentation de ${projectName}`} className="print-overlay fixed inset-0 z-[60] bg-page outline-none">
      {blocks === null ? (
        <p className="p-10 text-center text-sm text-ink-soft">Préparation de la présentation…</p>
      ) : plates.length === 0 ? (
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <h2 className="text-heading font-bold text-ink">Rien à présenter pour l'instant</h2>
          <p className="mt-2 text-sm text-ink-soft">Remplissez au moins une section, puis relancez la présentation.</p>
          <button type="button" onClick={onClose} className="btn-black mt-6">Revenir au brand book</button>
        </div>
      ) : (
        <PlanchesView name={projectName} description={description} color={safeBrandColor(primaryColor)} chapters={plates} actions={actions} downloadedBy={downloadedBy} />
      )}
    </div>
  );
};

export default PresentationMode;
