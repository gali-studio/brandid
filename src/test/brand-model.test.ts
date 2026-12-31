import { exampleBlock } from "@/lib/examples";
import { describe, expect, it } from "vitest";
import { BRAND_TYPES, CHAPTERS, FAMILIES, sectionGuide, typeForSector } from "@/data/brandModel";
import { INDUSTRIES } from "@/data/industries";
import { TEMPLATES } from "@/data/templates";
import { composePlan, orderedPlan, planSize, toggleChapter, toggleSection } from "@/lib/brandModel";

const titles = CHAPTERS.map((c) => c.title);
const sections = CHAPTERS.flatMap((c) => c.sections.map((s) => s.title));

describe("catalogue", () => {
  it("ne contient ni doublon ni référence inconnue", () => {
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(sections).size).toBe(sections.length); // le conseil se retrouve par le titre
    for (const t of TEMPLATES) expect(titles).toEqual(expect.arrayContaining(t.chapters));
    for (const b of BRAND_TYPES) {
      expect(titles).toEqual(expect.arrayContaining([...b.chapters, ...(b.skip ?? [])]));
      expect(sections, b.id).toEqual(expect.arrayContaining(b.sections));
    }
    for (const f of FAMILIES) expect(CHAPTERS.some((c) => c.family === f.id)).toBe(true);
  });
  it("annonce le bon nombre de chapitres sur le site", () => expect([CHAPTERS.length, BRAND_TYPES.length]).toEqual([41, 8]));
  it("propose chaque chapitre de métier à son métier, et à lui seul", () => {
    for (const c of CHAPTERS.filter((x) => x.only)) {
      const users = BRAND_TYPES.filter((b) => b.chapters.includes(c.title)).map((b) => b.id);
      expect(users.sort(), c.title).toEqual([...c.only!].sort());
    }
  });
  it("recommande un seul modèle : Essentiel", () => expect(TEMPLATES.filter((t) => t.recommended).map((t) => t.id)).toEqual(["essential"]));
  it("rattache chaque secteur à un type", () => {
    for (const i of INDUSTRIES) expect(BRAND_TYPES.some((b) => b.id === typeForSector(i.value)), i.value).toBe(true);
    expect(typeForSector("")).toBeNull();
  });
  it("illustre chaque section d'Identité et de Cibles par un exemple", () => {
    for (const s of CHAPTERS.filter((c) => ["Identité", "Cibles"].includes(c.title)).flatMap((c) => c.sections)) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section d'Architecture de marque par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Architecture de marque")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section d'Offres et méthode par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Offres et méthode")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Logo par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Logo")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Couleurs par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Couleurs")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Typographie par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Typographie")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section d'Iconographie par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Iconographie")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Photographie par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Photographie")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Mise en page par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Mise en page")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section du Design system par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Design system")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Fichiers et licences par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Fichiers et licences")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Motion design par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Motion design")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section d'Identité sonore par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Identité sonore")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section d'Illustrations et matières par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Illustrations et matières")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Vidéo par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Vidéo")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section de Pochettes et sorties par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Pochettes et sorties")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("illustre chaque section du modèle par un exemple", () => {
    expect(CHAPTERS.flatMap((c) => c.sections.filter((s) => !s.example).map((s) => `${c.title} / ${s.title}`))).toEqual([]);
  });
  it("écrit les à faire / à éviter dans un format insérable", () => {
    for (const s of CHAPTERS.flatMap((c) => c.sections).filter((s) => s.block === "dodont"))
      expect(exampleBlock(s.block, s.example!).type, s.title).toBe("dodont");
  });
  it("illustre chaque section de Messages clés par un exemple", () => {
    for (const s of CHAPTERS.find((c) => c.title === "Messages clés")!.sections) expect(s.example, s.title).toBeTruthy();
  });
  it("donne un conseil par section, rien pour un titre inventé", () => {
    expect(sectionGuide("Mode clair et mode sombre")?.block).toBe("colors_pro");
    expect(sectionGuide("Ma section")).toBeUndefined();
  });
});

describe("plan proposé", () => {
  it("sans type, reste le modèle seul", () => {
    for (const t of TEMPLATES) expect(Object.keys(composePlan(t.id, null)).sort()).toEqual([...t.chapters].sort());
  });
  it("change avec le métier et grandit avec le modèle", () => {
    expect(Object.keys(composePlan("startup", "saas"))).toEqual(expect.arrayContaining(["Design system", "Textes d'interface"]));
    expect(Object.keys(composePlan("startup", "distribution"))).toContain("Points de vente");
    expect(Object.keys(composePlan("complete", "saas"))).not.toContain("Papeterie");
    for (const b of BRAND_TYPES) {
      const sizes = TEMPLATES.map((t) => planSize(composePlan(t.id, b.id)).sections);
      expect(sizes, b.id).toEqual([...sizes].sort((x, y) => x - y));
      expect(planSize(composePlan("minimal", b.id)).chapters).toBe(5);
    }
  });
  it("suit l'ordre du catalogue, chapitres de l'agence en dernier", () => {
    const plan = { Partenariats: ["Introduction"], ...composePlan("minimal", "saas") };
    const order = orderedPlan(plan).map((c) => c.title);
    expect(order.at(-1)).toBe("Partenariats");
    expect(order.indexOf("Logo")).toBeLessThan(order.indexOf("Ton de voix"));
  });
});

describe("réglages du plan", () => {
  it("coche et décoche sans laisser de chapitre vide", () => {
    let plan = toggleChapter({}, "Iconographie", null);
    expect(plan.Iconographie).toEqual(["Style d'icônes", "Grille"]);
    plan = toggleSection(plan, "Iconographie", "Style d'icônes");
    plan = toggleSection(plan, "Iconographie", "Grille");
    expect(plan).toEqual({});
    expect(toggleSection({}, "Couleurs", "Conversions CMJN et Pantone")).toEqual({ Couleurs: ["Conversions CMJN et Pantone"] });
  });
});
