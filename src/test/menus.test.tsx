import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { matches } from "@/components/CommandPalette";
import { filterPlan } from "@/components/viewer/ViewerSidebar";
import { inView, toView, viewCounts, viewPath } from "@/lib/brandViews";

const day = 86_400_000;
const at = (days: number) => new Date(Date.now() + days * day).toISOString();
const brands = [
  { id: "a", status: "draft" },
  { id: "b", status: "published" },
  { id: "c", status: "published" },
  { id: "d", status: "archived" },
];
const ctx = { reviewing: new Set(["a", "d"]), licences: { b: { status: "beta" as const, period_end: at(5) }, c: { status: "active" as const, period_end: at(200) } } };

describe("vues du menu", () => {
  it("compte chaque vue sans jamais mélanger les archives", () => {
    expect(viewCounts(brands, ctx)).toEqual({ toutes: 3, revue: 1, publiees: 2, renouveler: 1, archives: 1 });
  });
  it("ne réclame pas de renouvellement sans licence connue", () => {
    expect(inView({ id: "z", status: "published" }, "renouveler", ctx)).toBe(false);
  });
  it("retombe sur toutes les marques si l'adresse est inconnue", () => {
    expect([toView(null), toView("x"), toView("revue")]).toEqual(["toutes", "toutes", "revue"]);
    expect([viewPath("toutes"), viewPath("archives")]).toEqual(["/dashboard", "/dashboard?vue=archives"]);
  });
});

describe("recherche", () => {
  it("ignore les accents et l'ordre des mots", () => {
    expect(matches("Épicerie Élan", "elan epi")).toBe(1);
    expect(matches("Épicerie Élan", "kora")).toBe(0);
  });
});

it("aucun menu ne partage l'ancien jeton, qui survit à une désactivation", () => {
  for (const file of ["src/components/CommandPalette.tsx", "src/components/dashboard/BrandMenu.tsx", "src/pages/BrandSettingsPage.tsx"]) {
    expect(readFileSync(file, "utf8"), file).not.toContain("share_token");
  }
});

describe("plan de l'éditeur", () => {
  const sec = (id: string, title: string) => ({ id, title, approved: false, comments: 0 });
  const plan = [
    { id: "1", title: "Couleurs", sections: [sec("a", "Palette principale"), sec("b", "Dégradés")] },
    { id: "2", title: "Logo", sections: [sec("c", "Versions")] },
  ];
  it("trouve une section sans accent, ou tout un chapitre par son nom", () => {
    expect(filterPlan(plan, "degrad").flatMap((c) => c.sections.map((s) => s.id))).toEqual(["b"]);
    expect(filterPlan(plan, "coul")[0].sections).toHaveLength(2);
    expect(filterPlan(plan, "  ")).toBe(plan);
    expect(filterPlan(plan, "zzz")).toEqual([]);
  });
});
