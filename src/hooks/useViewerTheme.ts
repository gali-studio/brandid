import { useEffect, useState, useCallback } from "react";

export type ViewerTheme = "dark" | "light";

const STORAGE_KEY = "brandid_viewer_theme";

/**
 * Hook to manage the viewer's preview theme (dark / light).
 * Priority order:
 *   1. URL param ?theme=light|dark (forces and persists nothing — read-only)
 *   2. localStorage(brandid_viewer_theme)
 *   3. default 'dark'
 */
export function useViewerTheme(defaultTheme: ViewerTheme = "light") {
  const readInitial = (): ViewerTheme => {
    if (typeof window === "undefined") return defaultTheme;
    try {
      const url = new URL(window.location.href);
      const param = url.searchParams.get("theme");
      if (param === "light" || param === "dark") return param;
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark") return stored;
    } catch { /* ignore */ }
    return defaultTheme;
  };

  const [theme, setThemeState] = useState<ViewerTheme>(readInitial);
  const [forcedByUrl] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const p = new URL(window.location.href).searchParams.get("theme");
    return p === "light" || p === "dark";
  });

  const setTheme = useCallback((next: ViewerTheme) => {
    setThemeState(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* ignore */ }
  }, []);

  const toggle = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  // Reflect into a data attribute on documentElement so CSS can target it
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-viewer-theme", theme);
    return () => {
      document.documentElement.removeAttribute("data-viewer-theme");
    };
  }, [theme]);

  return { theme, setTheme, toggle, forcedByUrl };
}
