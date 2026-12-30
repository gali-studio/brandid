/** Bouton qui ouvre la section : le bloc prévu, ou un texte quand le modèle attend une image. */
export const startBlock = (block: string) => (block === "image" ? "text" : block);
export const START_LABELS: Record<string, string> = { text: "Ajouter un texte", spacing: "Définir l'échelle", image: "Importer une image", file: "Importer des fichiers", video: "Ajouter une vidéo", tokens: "Créer les jetons", dodont: "Ajouter à faire / à éviter" };

export const TOKENS_EXAMPLE = "Couleurs bleu, jaune et vert ; rôles primary, background, card, foreground ; rayons et hauteurs des boutons, champs et cartes.";
const tokens = (pairs: string[][]) => pairs.map(([name, value]) => ({ name, value }));
const TOKEN_LAYERS = {
  reference: tokens([["color.bleu", "#1E3A8A"], ["color.jaune", "#F1C40F"], ["color.vert", "#166534"]]),
  semantic: tokens([["primary", "#1E3A8A"], ["background", "#F4F5F6"], ["card", "#FFFFFF"], ["foreground", "#16181A"]]),
  component: tokens([["button.radius", "999px"], ["button.height", "44px"], ["field.radius", "12px"], ["field.height", "52px"], ["card.radius", "16px"]]),
};

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Bloc prêt à modifier à partir de l'exemple d'une section. `isExample` le garde hors de la vue client. */
export const MOTION_EXAMPLE = "Court 150 ms, moyen 250 ms, tracé du monogramme 800 ms. Une seule courbe : cubic-bezier(0.2, 0, 0, 1).";
const TOKEN_SETS: Record<string, object> = {
  [TOKENS_EXAMPLE]: TOKEN_LAYERS,
  [MOTION_EXAMPLE]: {
    reference: tokens([["duration.court", "150ms"], ["duration.moyen", "250ms"], ["duration.trace", "800ms"], ["easing.standard", "cubic-bezier(0.2, 0, 0, 1)"]]),
    semantic: [],
    component: [],
  },
};

/** Bloc prêt à modifier à partir de l'exemple d'une section. `isExample` le garde hors de la vue client. */
export function exampleBlock(block: string, example: string): { type: string; content: Record<string, unknown> } {
  if (block === "tokens" && example === TOKENS_EXAMPLE) return { type: "tokens", content: { layers: TOKEN_LAYERS, isExample: true } };
  if (block === "spacing") {
    const scale = example.match(/Échelle ([\d, ]+)\./);
    if (scale) {
      const values = scale[1].split(",").map(Number).filter((n) => n > 0);
      return { type: "spacing", content: { values, note: example.replace(scale[0], "").trim(), isExample: true } };
    }
  }
  if (block === "dodont") {
    const parts = example.match(/^À faire : (.+?) À éviter : (.+)$/);
    if (parts) return { type: "dodont", content: { do: { description: parts[1] }, dont: { description: parts[2] }, isExample: true } };
  }
  return { type: "text", content: { html: `<p>${escape(example)}</p>`, isExample: true } };
}

/** La marque d'exemple tombe à la première vraie modification, pas à un simple réenregistrement. */
type Content = Record<string, unknown> & { isExample?: unknown };
export function withExampleFlag(previous: Content | null | undefined, next: Content): Content {
  if (!previous?.isExample) return next;
  const { isExample: _a, ...before } = previous;
  const { isExample: _b, ...after } = next ?? {};
  return JSON.stringify(before) === JSON.stringify(after) ? { ...after, isExample: true } : after;
}
