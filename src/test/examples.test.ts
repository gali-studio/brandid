import { describe, it, expect } from "vitest";
import { sectionGuide } from "@/data/brandModel";
import { isBlockEmpty } from "@/lib/blocks";
import { exampleBlock, startBlock, withExampleFlag } from "@/lib/examples";

describe("exemples à insérer", () => {
  it("prépare l'échelle d'espacement de Scoptiva", () => {
    const b = exampleBlock("spacing", sectionGuide("Marges")!.example!);
    expect(b.content.values).toEqual([4, 8, 12, 16, 20, 24, 32, 40, 56]);
    expect(b.content.note).toContain("16 px sur mobile");
  });

  it("prépare de vrais jetons pour le design system", () => {
    const b = exampleBlock("tokens", sectionGuide("Jetons de design")!.example!);
    expect(b.type).toBe("tokens");
    expect((b.content.layers as { component: unknown[] }).component).toHaveLength(5);
  });

  it("prépare les durées et la courbe du motion design", () => {
    const b = exampleBlock("tokens", sectionGuide("Courbes et durées")!.example!);
    expect((b.content.layers as { reference: unknown[] }).reference).toHaveLength(4);
  });

  it("sépare à faire et à éviter, et échappe le texte", () => {
    expect(exampleBlock("dodont", sectionGuide("Cadrage")!.example!).type).toBe("dodont");
    expect(exampleBlock("image", "<b>").content.html).toBe("<p>&lt;b&gt;</p>");
    expect(startBlock("image")).toBe("text");
  });

  it("cache l'exemple au client jusqu'à sa modification", () => {
    const { type, content } = exampleBlock("text", "Exemple");
    expect(isBlockEmpty({ block_type: type, content })).toBe(true);
    expect(withExampleFlag(content, { ...content }).isExample).toBe(true);
    const edited = withExampleFlag(content, { ...content, html: "<p>À moi</p>" });
    expect(edited.isExample).toBeUndefined();
    expect(isBlockEmpty({ block_type: type, content: edited })).toBe(false);
  });
});
