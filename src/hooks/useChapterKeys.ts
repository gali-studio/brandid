import { useEffect, useRef, useState } from "react";

const PAUSE_MS = 700;

/** Une fenêtre ouverte garde le clavier. Un panneau fermé reste dans la page, marqué `aria-hidden`. */
const dialogOpen = () => !!document.querySelector('[role=dialog]:not([aria-hidden="true"]), [role=alertdialog]');

/**
 * Taper le numéro d'un chapitre (« 1 », « 13 ») y conduit. On attend la suite seulement
 * si un numéro plus long existe ; Entrée valide tout de suite, Échap annule.
 * `jump` reçoit l'indice du chapitre (0 pour le premier). Renvoie la saisie en cours.
 */
export function useChapterKeys(count: number, jump: (index: number) => void): string {
  const [typed, setTyped] = useState("");
  const buffer = useRef("");
  const onJump = useRef(jump);
  onJump.current = jump;

  useEffect(() => {
    if (!count) return;
    let timer = 0;
    const set = (value: string) => { buffer.current = value; setTyped(value); };
    const go = () => {
      const n = Number(buffer.current);
      window.clearTimeout(timer);
      set("");
      if (n >= 1 && n <= count) onJump.current(n - 1);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || t?.closest?.("input, textarea, select, [contenteditable=true]") || dialogOpen()) return;
      if (buffer.current && (e.key === "Enter" || e.key === "Escape")) {
        e.preventDefault();
        if (e.key === "Escape") { window.clearTimeout(timer); set(""); }
        else go();
        return;
      }
      // `code` désigne la touche elle-même : sur un clavier AZERTY, la rangée des chiffres répond sans Maj.
      const digit = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1] ?? (/^\d$/.test(e.key) ? e.key : null);
      if (digit === null) return;
      e.preventDefault();
      window.clearTimeout(timer);
      let next = buffer.current + digit;
      if (Number(next) > count) next = digit;
      set(next);
      const complete = next.length >= String(count).length || Number(next) * 10 > count;
      if (Number(next) > 0 && complete) go();
      else timer = window.setTimeout(go, PAUSE_MS);
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); window.clearTimeout(timer); };
  }, [count]);

  return typed;
}
