import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { guessAssetType, isLightArtwork } from "@/lib/assetType";

describe("fichiers de marque", () => {
  it("range un fichier d'après son nom et son format", () => {
    expect(guessAssetType("scoptiva-logotype-bleu.svg")).toBe("logo");
    expect(guessAssetType("Emblème.png")).toBe("logo");
    expect(guessAssetType("salon.jpg")).toBe("banner");
    expect(guessAssetType("Identité.PDF")).toBe("guide");
  });
  it("reconnaît un logo clair sans confondre un autre mot", () => {
    expect(isLightArtwork("logo-blanc")).toBe(true);
    expect(isLightArtwork("pastille_blanche")).toBe(true);
    expect(isLightArtwork("casablanca")).toBe(false);
  });
});

describe("texte mis en forme", () => {
  it("a un style réel : les classes prose n'existent pas dans ce projet", () => {
    for (const f of ["ReadOnlyBlock", "SectionBlockEditor", "PlancheBlock"]) {
      expect(readFileSync(`src/components/viewer/${f}.tsx`, "utf8")).not.toMatch(/["\s.]prose[\s"\]]/);
    }
    expect(readFileSync("src/index.css", "utf8")).toContain(".rich ul { list-style: disc; }");
  });
});
