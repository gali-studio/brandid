import { describe, expect, it } from "vitest";
import { collectFiles, numberChapters, withDownloads } from "@/lib/brandFiles";
import type { Chapter } from "@/components/viewer/ReadOnlyBlock";

const chapters = (blocks: { block_type: string; content: any }[]) =>
  [{ id: "c", title: "Logo", sort_order: 0, sections: [{ id: "s", blocks }] }] as unknown as Chapter[];

describe("chapitre Téléchargements", () => {
  it("rassemble les fichiers, sans doublon ni exemple", () => {
    const files = collectFiles(chapters([
      { block_type: "file", content: { fileName: "guide.pdf", url: "https://x.test/a/guide.pdf" } },
      { block_type: "image", content: { caption: "Logo principal", url: "https://x.test/a/logo.png" } },
      { block_type: "image", content: { url: "https://x.test/a/logo.png" } },
      { block_type: "image", content: { url: "https://x.test/a/ex.png", isExample: true } },
    ]));
    expect(files.map((f) => [f.group, f.name])).toEqual([["Logos et images", "Logo principal.png"], ["Documents", "guide.pdf"]]);
  });

  it("n'inclut pas une police dont la licence interdit le partage", () => {
    const font = { family: "X", license: "commercial", files: [{ name: "x.woff2", url: "https://x.test/x.woff2" }] };
    expect(collectFiles(chapters([{ block_type: "typography", content: font }]))).toEqual([]);
  });

  it("montre l'aperçu d'une police même sans droit de partage", () => {
    const font = { family: "X", license: "restricted", files: [{ name: "x.woff2", url: "https://x.test/x.woff2" }] };
    const out = withDownloads(chapters([{ block_type: "typography", content: font }]), "A");
    expect(out).toHaveLength(2);
    expect(out[1].sections[0].blocks[0].content.fonts).toHaveLength(1);
  });

  it("n'ajoute rien à un brand book vide, et propose le PDF dès qu'il a un contenu", () => {
    expect(withDownloads([], "A")).toEqual([]);
    expect(withDownloads(chapters([]), "A")).toHaveLength(2);
  });

  it("numérote à partir de 01", () => {
    expect(numberChapters([{ title: "Logo" }, { title: "Couleurs" }]).map((c) => c.title)).toEqual(["01 · Logo", "02 · Couleurs"]);
  });
});
