import { describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { BLOCK_LABELS, changeSubject, isBlockEmpty, safeEmbedUrl, safeUrl, statusLabel } from "@/lib/blocks";
import { validateIdentity } from "@/lib/identity";
import { moveItem, sectionInView } from "@/lib/structure";
import { readableOn, getContrastRatio } from "@/lib/color-utils";
import { TEMPLATES } from "@/data/templates";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { safeRedirect, withRedirect } from "@/lib/redirect";
import { surfaceFor } from "@/lib/surface";
import { accessState, type AdminBrand } from "@/lib/admin";
import { statusConfig, toStatus } from "@/components/viewer/SectionStatusBadge";
import { chapterStatusConfig } from "@/components/viewer/ChapterStatusBadge";
import ColorBlockPro from "@/components/blocks/ColorBlockPro";
import { ReadOnlyBlock } from "@/components/viewer/ReadOnlyBlock";

/** Un contenu rempli par type proposé dans l'éditeur. */
const FILLED: Record<string, unknown> = {
  text: { html: "<p>Bonjour</p>" },
  heading: { html: "Titre", level: "h2" },
  image: { url: "https://x.test/a.png" },
  video: { embedUrl: "https://www.youtube.com/embed/abcdefghijk" },
  colors_pro: { colors: [{ name: "Forêt", hex: "#14532D" }] },
  typography: { family: "Inter", role: "Titres" },
  dodont: { do: { description: "Laisser respirer" } },
  tokens: { layers: { reference: [{ name: "vert", value: "#14532D" }], semantic: [], component: [] } },
  spacing: { values: [4, 8] },
  elevation: { shadows: [], borders: [], radii: [] },
  accessibility: { fg: "#111111", bg: "#FFFFFF" },
  icon_library: { icons: [{ id: "1", name: "fleche", url: "https://x.test/i.svg", path: "p" }] },
  persona: { personas: [{ id: "1", name: "Awa", goal: "Vendre" }] },
  illustrations: { items: [{ id: "1", url: "https://x.test/i.png", caption: "Scène" }] },
  link: { url: "https://x.test", title: "Site" },
  file: { url: "https://x.test/f.pdf", fileName: "f.pdf" },
};
const block = (block_type: string, content: unknown) => ({ id: "b", section_id: "s", block_type, position: 0, content });

describe("blocs : ce que l'agence remplit, le client le voit", () => {
  const picker = readFileSync("src/components/blocks/BlockPicker.tsx", "utf8");
  const types = [...picker.matchAll(/\{ type: "(\w+)"/g)].map((m) => m[1]);

  it("propose des types connus", () => {
    expect(types.length).toBeGreaterThan(10);
    expect(types.filter((t) => !(t in FILLED))).toEqual([]);
  });

  it.each(Object.keys(FILLED))("affiche un bloc %s rempli", (type) => {
    expect(renderToStaticMarkup(<ReadOnlyBlock block={block(type, FILLED[type]) as never} />).length).toBeGreaterThan(20);
  });

  it.each(Object.keys(FILLED))("n'affiche rien pour un bloc %s vide", (type) => {
    expect(isBlockEmpty(block(type, {}) as never)).toBe(true);
    expect(renderToStaticMarkup(<ReadOnlyBlock block={block(type, {}) as never} />)).toBe("");
  });

  it("refuse les adresses dangereuses", () => {
    expect(safeUrl("javascript:alert(1)")).toBeNull();
    expect(safeUrl("data:text/html,x")).toBeNull();
    expect(safeUrl("exemple.ci")).toBe("https://exemple.ci/");
    expect(safeEmbedUrl("https://evil.test/embed/x")).toBeNull();
    expect(safeEmbedUrl("https://player.vimeo.com/video/12")).toBe("https://player.vimeo.com/video/12");
  });
});

describe("identité et plan", () => {
  const ok = { name: "A", description: "", sector: "", country: "", primary_color: "#ff6600" };
  it("contrôle le nom et la couleur", () => {
    expect(validateIdentity(ok)).toBeNull();
    expect(validateIdentity({ ...ok, name: "" })).toMatch(/nom/);
    expect(validateIdentity({ ...ok, primary_color: "rouge" })).toMatch(/couleur/);
  });
  it("déplace sans jamais perdre d'élément", () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(moveItem([1, 2, 3], 2, 3)).toEqual([1, 2, 3]);
  });
  it("garde quatre modèles illustrés, du plus simple au plus complet", () => {
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(4);
    const files = readdirSync("public/images/modeles");
    for (const t of TEMPLATES) expect(files).toEqual(expect.arrayContaining([`${t.id}.webp`, `${t.id}-576.webp`]));
    const sizes = TEMPLATES.map((t) => t.chapters.length);
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
  });
  it("choisit un texte lisible sur toute couleur de marque", () => {
    for (const hex of ["#FF6600", "#256644", "#EC4899", "#FFFFFF", "#000000", "#FACC15"]) {
      expect(getContrastRatio(hex, readableOn(hex))).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("design system", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? files(p) : /\.tsx$/.test(p) ? [p] : [];
    });
  const sources = files("src").filter((f) => !f.includes("/test/")).map((f) => [f, readFileSync(f, "utf8")] as const);

  it("n'écrit pas les couleurs de l'interface à la main", () => {
    const banned = /(?:text|bg|border|ring)-\[(?:#(?:1A1A18|6B6967|9E9A97|FF6600|FF5E1F|F5F4F2|EDEDEC|16A34A|DC2626)|rgba\(0,0,0)/i;
    expect(sources.filter(([, s]) => banned.test(s)).map(([f]) => f)).toEqual([]);
  });
  it("ne descend pas sous 12 px (11 px pour les surtitres en capitales)", () => {
    expect(sources.filter(([, s]) => /text-\[(?:[0-9]|10|11)(?:\.\d+)?px\]/.test(s)).map(([f]) => f)).toEqual([]);
  });
  it("tient les contrastes de texte annoncés", () => {
    const pairs = [["#575553", "#FAF9F7"], ["#6B6967", "#F4F2EF"], ["#C23600", "#FAF9F7"], ["#C23600", "#FFEFE9"]];
    for (const [a, b] of pairs) expect(getContrastRatio(a, b)).toBeGreaterThanOrEqual(4.5);
    // Blanc sur orange : admis en 16 px gras sur les boutons (décision du fondateur), jamais sous 3:1.
    for (const orange of ["#FF5E1F", "#E8480C"]) expect(getContrastRatio("#FFFFFF", orange)).toBeGreaterThanOrEqual(3);
  });
});

describe("polices par surface", () => {
  it("attribue chaque page à une seule voix", () => {
    expect(["/", "/pricing", "/login", "/brandit"].map(surfaceFor)).toEqual(["site", "site", "site", "site"]);
    expect(["/dashboard", "/brand/x/settings", "/admin", "/settings"].map(surfaceFor)).toEqual(["app", "app", "app", "app"]);
    expect(["/p/abc", "/r/abc"].map(surfaceFor)).toEqual(["brandbook", "brandbook"]);
  });
});

describe("accès bêta", () => {
  const now = Date.parse("2027-01-10T00:00:00Z");
  const state = (licence_status: AdminBrand["licence_status"], licence_end: string | null) => accessState({ licence_status, licence_end }, now);
  it("lit l'état d'une licence", () => {
    expect(state(null, null)).toBe("none");
    expect(state("beta", "2027-03-02T00:00:00Z")).toBe("beta");
    expect(state("beta", "2027-01-20T00:00:00Z")).toBe("soon");
    expect(state("beta", "2027-01-09T00:00:00Z")).toBe("ended");
    expect(state("active", "2027-12-01T00:00:00Z")).toBe("paid");
    expect(state("expired", "2027-12-01T00:00:00Z")).toBe("ended");
  });
});

describe("statuts de section", () => {
  it("montre à l'agence la modification demandée par le client", () => {
    expect(statusConfig[toStatus("rejected")].label).toBe("Modification demandée");
    expect(toStatus("needs_changes")).toBe("rejected");
    expect(toStatus("inconnu")).toBe("pending");
  });
});

describe("retour après connexion", () => {
  it("garde la page demandée et refuse toute adresse externe", () => {
    expect(safeRedirect("/brand/new?template=minimal")).toBe("/brand/new?template=minimal");
    for (const bad of ["https://evil.test", "//evil.test", "/\\evil.test", "/login", "", null]) expect(safeRedirect(bad)).toBeNull();
    expect(withRedirect("/login", "/admin")).toBe("/login?redirect=%2Fadmin");
    expect(withRedirect("/login", null)).toBe("/login");
  });
});

describe("historique lisible", () => {
  it("nomme chaque type de bloc en français", () => {
    for (const type of Object.keys(FILLED)) expect(BLOCK_LABELS[type], type).toBeTruthy();
    expect(changeSubject({ entity_type: "block", entity_label: "heading" })).toBe("bloc Titre");
    expect(changeSubject({ entity_type: "block", entity_label: "inconnu" })).toBe("bloc de contenu");
    expect(changeSubject({ entity_type: "section", entity_label: "Valeurs" })).toBe("Valeurs");
  });
  it("traduit les statuts de chapitre et de section", () => {
    for (const status of [...Object.keys(statusConfig), ...Object.keys(chapterStatusConfig)]) expect(statusLabel(status), status).not.toBe(status);
  });
});

describe("section lue dans l'éditeur", () => {
  const tops = [{ id: "a", top: -200 }, { id: "b", top: 120 }, { id: "c", top: 380 }];
  const view = { top: 60, height: 600 };
  it("suit la section affichée, pas la suivante", () => {
    expect(sectionInView(tops, view, false)).toBe("b");
    expect(sectionInView([{ id: "a", top: 300 }], view, false)).toBe("a");
  });
  it("atteint la dernière section en bas de page", () => expect(sectionInView(tops, view, true)).toBe("c"));
});

it("le testeur de contraste juge chaque fond séparément", () => {
  const html = renderToStaticMarkup(<ColorBlockPro content={{ colors: [] } as any} canEdit onChange={() => {}} />);
  const [white, black] = [html.split("Sur blanc")[1].split("Sur noir")[0], html.split("Sur noir")[1]];
  expect(white).toContain("Insuffisant"); // #FF6600 sur blanc : 2,94:1
  expect(black).not.toContain("Insuffisant");
});
