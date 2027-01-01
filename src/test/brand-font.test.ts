import { describe, expect, it } from "vitest";
import { brandTypography } from "@/lib/brandFont";

const typo = (family: string) => ({ block_type: "typography", content: { family } });

describe("police de la marque", () => {
  it("prend le premier bloc Typographie qui nomme une police", () => {
    const chapters = [
      { sections: [{ blocks: [{ block_type: "text", content: {} }] }] },
      { sections: [{ blocks: [typo(" ")] }, { blocks: [typo("Raleway"), typo("IBM Plex Mono")] }] },
    ];
    expect(brandTypography(chapters)?.family).toBe("Raleway");
    expect(brandTypography([])).toBeNull();
  });
});
