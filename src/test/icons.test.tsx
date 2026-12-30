import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { zipSync, strToU8, unzipSync } from "fflate";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import IconLibraryBlock, { type IconLibraryContent } from "@/components/blocks/IconLibraryBlock";
import { filterIcons, makeZip, readZip } from "@/lib/icons";

const icons = [
  { id: "1", name: "camera", url: "u", path: "p", svg: "<svg></svg>", style: "Trait" },
  { id: "2", name: "scan", url: "u", path: "p", ext: "png", style: "Plein" },
];
const view = (content: IconLibraryContent, canEdit = false) => renderToStaticMarkup(<IconLibraryBlock blockId="b" content={content} canEdit={canEdit} onChange={() => {}} />);

describe("icônes", () => {
  it("ne garde d'un ZIP que les icônes", () => {
    const zip = zipSync({ "a/camera.svg": strToU8("<svg/>"), "notes.txt": strToU8("x"), "__MACOSX/a/._camera.svg": strToU8("x"), "scan.png": strToU8("x") });
    expect(readZip(zip).map((f) => f.name).sort()).toEqual(["camera.svg", "scan.png"]);
  });

  it("garde distinctes deux icônes de même nom", () => {
    const out = unzipSync(makeZip([{ name: "a", ext: "svg", data: "1" }, { name: "a", ext: "svg", data: "2" }]));
    expect(Object.keys(out)).toEqual(["a.svg", "a-2.svg"]);
  });

  it("filtre par nom et par attribut", () => {
    expect(filterIcons(icons, "cam", {}).map((i) => i.id)).toEqual(["1"]);
    expect(filterIcons(icons, "", { style: "Plein" }).map((i) => i.id)).toEqual(["2"]);
  });

  it("réserve l'ajout et les réglages à l'édition", () => {
    expect(view({ icons }, true)).toContain("Importer des fichiers");
    const client = view({ icons, grid: { size: 24, margin: 2 } });
    expect(client).not.toContain("Importer des fichiers");
    expect(client).not.toContain("Personnalisée");
    expect(client).toContain("Grille 24 × 24");
  });

  it("peut ne montrer que la grille", () => {
    const html = view({ icons, show: "grid", grid: { size: 32, margin: 3 } });
    expect(html).toContain("Grille 32 × 32");
    expect(html).not.toContain("Rechercher une icône");
  });
});
