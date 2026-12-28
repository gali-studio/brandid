import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TOURS, TOUR_EVENT, markTourSeen, tourSeen, tourTarget, type TourId, type TourStep } from "@/lib/tours";

interface Props {
  id: TourId;
  /** La visite attend que l'écran soit chargé. */
  ready: boolean;
}

const GAP = 12;
const WIDTH = 320;

/** Visite d'un écran : une bulle à la fois, près de l'outil dont elle parle. Échap ou « Passer » la ferme. */
const GuidedTour = ({ id, ready }: Props) => {
  const [steps, setSteps] = useState<TourStep[] | null>(null);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<DOMRect | null>(null);
  const [height, setHeight] = useState(180);
  const card = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);

  const start = useCallback(() => {
    const visible = TOURS[id].filter((s) => tourTarget(s.target));
    if (visible.length === 0) return;
    back.current = document.activeElement as HTMLElement | null;
    setI(0);
    setSteps(visible);
  }, [id]);

  const close = useCallback(() => {
    markTourSeen(id);
    setSteps(null);
    back.current?.focus?.();
  }, [id]);

  useEffect(() => {
    if (!ready || tourSeen(id)) return;
    const t = window.setTimeout(start, 600);
    return () => window.clearTimeout(t);
  }, [ready, id, start]);

  useEffect(() => {
    window.addEventListener(TOUR_EVENT, start);
    return () => window.removeEventListener(TOUR_EVENT, start);
  }, [start]);

  const step = steps?.[i];

  useLayoutEffect(() => {
    if (!step) return;
    tourTarget(step.target)?.scrollIntoView({ block: "nearest" });
    const place = () => {
      setBox(tourTarget(step.target)?.getBoundingClientRect() ?? null);
      if (card.current) setHeight(card.current.offsetHeight);
    };
    place();
    card.current?.focus();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [step]);

  useEffect(() => {
    if (!steps) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setI((n) => Math.min(n + 1, steps.length - 1));
      if (e.key === "ArrowLeft") setI((n) => Math.max(n - 1, 0));
      if (e.key === "Tab") {
        const f = [...(card.current?.querySelectorAll("button") ?? [])];
        const last = f[f.length - 1];
        const on = document.activeElement;
        if (e.shiftKey && (on === f[0] || on === card.current)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && on === last) { e.preventDefault(); f[0]?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps, close]);

  if (!steps || !step) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(WIDTH, vw - 32);
  let top = vh / 2 - height / 2;
  let left = vw / 2 - width / 2;
  if (box) {
    left = Math.min(Math.max(16, box.left + box.width / 2 - width / 2), vw - width - 16);
    if (box.bottom + GAP + height < vh) top = box.bottom + GAP;
    else if (box.top - GAP - height > 0) top = box.top - GAP - height;
    else {
      // Cible haute (le plan) : la bulle se place à côté, ou en bas de l'écran sur téléphone.
      top = Math.max(16, Math.min(box.top + 72, vh - height - 16));
      if (box.right + GAP + width < vw) left = box.right + GAP;
      else top = vh - height - 16;
    }
  }
  const last = i === steps.length - 1;

  return createPortal(
    <div className="no-print fixed inset-0 z-[400]">
      <div className="absolute inset-0" onClick={close} aria-hidden />
      {box ? (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-xl ring-2 ring-white transition-all duration-200"
          style={{ top: box.top - 6, left: box.left - 6, width: box.width + 12, height: box.height + 12, boxShadow: "0 0 0 9999px rgba(26,26,24,0.55)" }}
        />
      ) : (
        <div className="absolute inset-0 bg-ink/55" aria-hidden />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="visite-titre"
        aria-describedby="visite-texte"
        tabIndex={-1}
        className="absolute rounded-card bg-white p-5 shadow-float outline-none transition-[top,left] duration-200"
        style={{ top, left, width }}
      >
        <p className="meta">{i + 1} sur {steps.length}</p>
        <h2 id="visite-titre" className="mt-0.5 text-lg font-semibold text-ink">{step.title}</h2>
        <p id="visite-texte" className="mt-1 text-sm text-ink-soft">{step.text}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          {last ? <span /> : <button type="button" onClick={close} className="min-h-11 text-small font-medium text-ink-soft hover:text-ink">Passer</button>}
          <div className="flex gap-2">
            {i > 0 && <button type="button" onClick={() => setI(i - 1)} className="btn-ghost !px-4">Retour</button>}
            <button type="button" onClick={() => (last ? close() : setI(i + 1))} className="btn-black !px-5">{last ? "Terminer" : "Suivant"}</button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default GuidedTour;
