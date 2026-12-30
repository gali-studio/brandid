/** Bouton qui ouvre la section : le bloc prévu, ou un texte quand le modèle attend une image. */
export const startBlock = (block: string) => (block === "image" ? "text" : block);
export const START_LABELS: Record<string, string> = { text: "Ajouter un texte", spacing: "Définir l'échelle", image: "Importer une image" };

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Bloc prêt à modifier à partir de l'exemple d'une section. `isExample` le garde hors de la vue client. */
export function exampleBlock(block: string, example: string): { type: string; content: Record<string, unknown> } {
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
