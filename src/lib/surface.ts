/**
 * Trois surfaces, trois voix typographiques (docs/06-design/design-system.md, § 3).
 * L'attribut est posé sur <html> pour couvrir aussi les menus et dialogues.
 */
export type Surface = "site" | "app" | "brandbook";

const APP = /^\/(dashboard|brand|settings|notifications|account|admin)(\/|$)/;

export const surfaceFor = (pathname: string): Surface =>
  /^\/[pr]\//.test(pathname) ? "brandbook" : APP.test(pathname) ? "app" : "site";

export const applySurface = (pathname: string) => {
  document.documentElement.dataset.surface = surfaceFor(pathname);
};
