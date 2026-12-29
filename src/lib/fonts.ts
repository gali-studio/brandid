/** Chargement à la demande des polices Google utilisées dans un brand book. */
const LOCAL = ["Georgia", "Courier New", "Arial", "Times New Roman", "Helvetica", "Verdana"];
const loaded = new Set<string>(LOCAL);

export const FONT_SUGGESTIONS = [
  "Geist", "Inter", "Figtree", "Roboto", "Poppins", "Playfair Display", "Montserrat", "Lato", "Raleway", "Nunito",
  "DM Sans", "Space Grotesk", "Libre Baskerville", "Merriweather", "EB Garamond", "Bebas Neue", "Oswald",
  "Work Sans", "Plus Jakarta Sans", "Outfit", "Georgia", "Arial",
];

export function loadFont(name: string) {
  const clean = name.trim();
  if (!clean || loaded.has(clean) || !/^[\w\s-]{2,60}$/.test(clean)) return;
  loaded.add(clean);
  const family = encodeURIComponent(clean).replace(/%20/g, "+");
  // Google refuse toute la feuille si une seule graisse manque : on réessaie avec moins de graisses.
  const add = ([axis, ...rest]: string[]) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${family}${axis}&display=swap`;
    link.onerror = () => {
      link.remove();
      if (rest.length) add(rest);
    };
    document.head.appendChild(link);
  };
  add([":wght@400;500;600;700", ":wght@400;700", ""]);
}
