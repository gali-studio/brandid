import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import TypographyBlock from "@/components/blocks/TypographyBlock";
import { availableWeights, canDownload, fileFamily, newStyle, readFontName } from "@/lib/typography";

const files = [{ url: "https://x.test/Figtree-Bold.woff2", name: "Figtree-Bold.woff2", weight: 700 }];
const view = (content: object, canEdit = false) => renderToStaticMarkup(<TypographyBlock content={content} canEdit={canEdit} onChange={() => {}} />);

describe("typographie", () => {
  it("lit la graisse, le style et la famille dans le nom du fichier", () => {
    expect(readFontName("Figtree-SemiBoldItalic.woff2")).toEqual({ weight: 600, italic: true, variable: false, family: "Figtree" });
    expect(readFontName("IBMPlexMono-Medium.ttf").weight).toBe(500);
    expect(readFontName("AlbertSans-VariableFont_wght.ttf").variable).toBe(true);
  });

  it("n'autorise le téléchargement que si la licence le permet", () => {
    expect(canDownload({ license: "ofl" })).toBe(true);
    expect(canDownload({ license: "restricted" })).toBe(false);
    expect(canDownload({})).toBe(false);
    expect(view({ family: "Figtree", files, license: "ofl" })).toContain("Figtree-Bold.woff2");
    expect(view({ family: "Figtree", files, license: "restricted" })).not.toContain("Figtree-Bold.woff2");
  });

  it("ne propose que les graisses disponibles", () => {
    expect(availableWeights({ files })).toEqual([700]);
    expect(availableWeights({ family: "Figtree", weights: [400, 600] })).toEqual([400, 600]);
    expect(newStyle(2, [600, 700]).weight).toBe(600);
    expect(fileFamily(files)).toMatch(/^bf-/);
  });

  it("montre au client les styles enregistrés, sans les réglages", () => {
    const styles = [{ ...newStyle(0, [700]), text: "Chaque objet à sa place." }];
    const html = view({ family: "Figtree", styles });
    expect(html).toContain("Chaque objet à sa place.");
    expect(html).toContain("Essayez avec votre texte");
    expect(html).not.toContain("Retirer ce style");
    expect(view({ family: "Figtree", styles }, true)).toContain("Retirer ce style");
  });

  it("garde l'import fermé tant que la licence n'est pas choisie", () => {
    expect(view({ family: "Figtree" }, true)).toMatch(/accept="\.woff2,\.woff,\.ttf,\.otf"[^>]*disabled/);
    expect(view({ family: "Figtree", license: "ofl" }, true)).not.toMatch(/accept="\.woff2,\.woff,\.ttf,\.otf"[^>]*disabled/);
  });
});
