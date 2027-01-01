import { describe, it, expect } from "vitest";
import { missingSections } from "@/lib/missing";

const chapters = [
  { id: "c1", title: "Identité", sections: [{ id: "a", title: "Mission" }, { id: "b", title: "Vision" }, { id: "c", title: "Valeurs" }] },
  { id: "c2", title: "Logo", sections: [{ id: "d", title: "Principal" }, { id: "e", title: "Ancien texte", content_json: { text: "Déjà écrit" } }] },
];
const text = (section_id: string, html: string, extra = {}) => ({ section_id, block_type: "text", content: { html, ...extra } });

describe("missingSections", () => {
  it("signale les sections vides, les exemples non repris et garde le numéro du chapitre", () => {
    const out = missingSections(chapters, [
      text("a", "<p>Rempli</p>"),
      text("b", "<p><br></p>"),
      text("c", "<p>Exemple</p>", { isExample: true }),
    ]);
    expect(out.map((c) => [c.number, c.sections.map((s) => s.id)])).toEqual([
      ["01", ["b", "c"]],
      ["02", ["d"]],
    ]);
  });

  it("ne renvoie rien quand tout est rempli", () => {
    const out = missingSections(chapters, ["a", "b", "c", "d"].map((id) => text(id, "<p>ok</p>")));
    expect(out).toEqual([]);
  });
});
