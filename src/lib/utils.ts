import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Sans cette déclaration, tailwind-merge prendrait nos tailles nommées pour des couleurs
// et supprimerait l'une des deux (ex. « text-small text-ink »).
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["label", "small", "body", "heading", "object", "figure"] }],
      shadow: [{ shadow: ["card", "float", "sheet"] }],
      rounded: [{ rounded: ["card", "panel", "pill"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
