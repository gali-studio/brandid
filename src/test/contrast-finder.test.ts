import { describe, expect, it } from "vitest";
import { bestText, getContrastRatio, shadeFor } from "@/lib/color-utils";

describe("meilleur contraste", () => {
  it("choisit le texte le plus lisible, palette comprise", () => {
    expect(bestText("#FFFFFF").hex).toBe("#1A1A18");
    expect(bestText("#FFFFFF", ["#000000"]).hex).toBe("#000000");
  });

  it("propose la teinte la plus proche qui atteint le niveau", () => {
    expect(shadeFor("#000000", "#FFFFFF", 7)).toBe("#000000");
    const shade = shadeFor("#FF5E1F", "#FFFFFF", 4.5)!;
    expect(getContrastRatio(shade, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(shade, "#FFFFFF")).toBeLessThan(5);
  });
});
