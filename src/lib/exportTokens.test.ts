import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { generateCSS, generateStyleDictionaryJSON, namedColors } from "./exportTokens";

const layers = { reference: [], semantic: [], component: [] };

describe("export des couleurs", () => {
  it("nomme chaque couleur une seule fois et écarte les valeurs non hexadécimales", () => {
    const colors = namedColors([
      { colors: [{ name: "Bleu nuit", hex: "#172554" }, { name: "Bleu nuit", hex: "#000000" }] },
      { colors: ["#FFF", { name: "Faux", hex: "red; } body {" }] },
    ]);
    expect(colors.map((c) => c.name)).toEqual(["bleu-nuit", "bleu-nuit-2", "3"]);
  });

  it("écrit les couleurs en CSS et en JSON", () => {
    const content = { layers, colors: [{ name: "bleu", hex: "#1E3A8A" }] };
    expect(generateCSS(content)).toContain("--couleur-bleu: #1E3A8A;");
    expect(JSON.parse(generateStyleDictionaryJSON(content)).couleurs.bleu).toEqual({ value: "#1E3A8A", type: "color" });
  });
});
