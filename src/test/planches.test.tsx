import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PlanchesView from "@/components/viewer/PlanchesView";
import { ReadOnlyBlock } from "@/components/viewer/ReadOnlyBlock";
import { publicationChanges, toLayout } from "@/lib/publication";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const block = (id: string, section_id: string, block_type: string, content: unknown) => ({ id, section_id, block_type, position: 0, content }) as any;
const chapters = [
  { id: "c1", title: "Logo", sections: [
    { id: "s1", title: "Principal", blocks: [block("b1", "s1", "image", { url: "https://x.test/a.png" })] },
    { id: "s2", title: "Interdits", blocks: [block("b2", "s2", "text", { html: "<p>Ne pas incliner</p>" })] },
  ] },
  { id: "c2", title: "Couleurs", sections: [{ id: "s3", title: "Palette", blocks: [block("b3", "s3", "colors_pro", { colors: [{ name: "Forêt", hex: "#14532d" }] })] }] },
];

describe("rendu Planches", () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  const scrolled: string[] = [];
  beforeEach(async () => {
    scrolled.length = 0;
    Element.prototype.scrollIntoView = function () { scrolled.push((this as HTMLElement).dataset.planche!); };
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    await act(async () => root.render(<PlanchesView name="Marque" color="#14532D" chapters={chapters} />));
  });
  afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); });

  it("donne un écran à la couverture et à chaque section", () => {
    expect([...host.querySelectorAll("[data-planche]")].map((p) => p.querySelector("h1,h2")!.textContent)).toEqual(["Marque", "Principal", "Interdits", "Palette"]);
    expect(host.textContent).toContain("Logo 2/2");
  });

  it("garde un contenu vivant : texte lisible et code couleur copiable", () => {
    expect(host.textContent).toContain("Ne pas incliner");
    expect(host.querySelector('button[aria-label="Copier le code #14532D de Forêt"]')).toBeTruthy();
  });

  it("se parcourt au clavier, sans gêner la saisie", async () => {
    const press = (key: string, target: EventTarget = window) => act(async () => { target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })); });
    await press("ArrowRight");
    await press("End");
    expect(scrolled).toEqual(["1", "3"]);
    const input = host.appendChild(document.createElement("input"));
    await press("ArrowRight", input);
    expect(scrolled).toHaveLength(2);
  });
});

describe("choix du rendu", () => {
  const base = { usePassword: false, password: "", expiresOn: "" };
  it("garde « document » pour toute valeur inconnue", () => {
    expect([toLayout(undefined), toLayout("x"), toLayout("planches")]).toEqual(["document", "document", "planches"]);
  });
  it("n'écrit le rendu que s'il est choisi", () => {
    expect(publicationChanges(base)).not.toHaveProperty("layout");
    expect(publicationChanges({ ...base, layout: "planches" })).toMatchObject({ layout: "planches" });
  });
});

it("ne montre pas au lecteur la liste de travail de l'agence", () => {
  const html = (checked: boolean[]) => renderToStaticMarkup(<ReadOnlyBlock block={block("a", "s", "accessibility", { fg: "#111111", bg: "#FFFFFF", rules: ["Focus visible", "Texte alternatif"], checked })} />);
  expect(html([false, false])).not.toContain("Focus visible");
  expect(html([true, false])).toContain("Focus visible");
  expect(html([true, false])).not.toContain("Texte alternatif");
});

it("l'impression n'enlève ni les couleurs ni les codes copiables", async () => {
  const { readFileSync, existsSync } = await import("node:fs");
  const print = readFileSync("src/index.css", "utf8").split("@media print").slice(1).join("");
  expect(print).toContain(".print-flow");
  expect(print).not.toMatch(/(^|[\s,])(button|input)\b[^{}]*\{[^}]*display:\s*none/);
  expect(existsSync("public/print.css")).toBe(false);
});
