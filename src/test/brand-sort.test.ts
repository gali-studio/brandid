import { describe, expect, it } from "vitest";
import { sortBrands } from "@/lib/brandList";

const brands = [
  { id: "a", name: "Zèbre", updated_at: "2027-01-01" },
  { id: "b", name: "Awa", updated_at: "2026-12-01" },
];
const ids = (list: { id: string }[]) => list.map((b) => b.id).join("");

describe("tri des marques par colonne", () => {
  it("trie par nom et s'inverse au second clic", () => {
    expect(ids(sortBrands(brands, "nom", {}))).toBe("ba");
    expect(ids(sortBrands(brands, "nom", {}, true))).toBe("ab");
  });

  it("trie par libellé de statut ou d'étape", () => {
    expect(ids(sortBrands(brands, "statut", {}, false, (b) => (b.id === "a" ? "Publié" : "Brouillon")))).toBe("ba");
  });
});
