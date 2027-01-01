import { useSyncExternalStore } from "react";
import { surfaceFor } from "@/lib/surface";

/** Système, clair ou sombre, pour le site et l'application. Un brand book public garde ses propres réglages. */
export type ThemeChoice = "system" | "light" | "dark";

const KEY = "brandid_theme";
const listeners = new Set<() => void>();
const media = () => window.matchMedia?.("(prefers-color-scheme: dark)");

export function readTheme(): ThemeChoice {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw === "light" || raw === "dark" ? raw : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(pathname = window.location.pathname) {
  const choice = readTheme();
  const dark = surfaceFor(pathname) !== "brandbook" && (choice === "dark" || (choice === "system" && !!media()?.matches));
  if (dark) document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
}

export function setTheme(choice: ThemeChoice) {
  try { window.localStorage.setItem(KEY, choice); } catch { /* stockage indisponible */ }
  applyTheme();
  listeners.forEach((l) => l());
}

media()?.addEventListener?.("change", () => applyTheme());

export const useTheme = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, readTheme);
