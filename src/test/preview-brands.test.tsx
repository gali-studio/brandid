import { act } from "react";
import { createRoot } from "react-dom/client";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BrandBookPreview from "@/components/public/BrandBookPreview";
import { PREVIEW_BRANDS } from "@/data/previewBrands";
import { getContrastRatio } from "@/lib/color-utils";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
beforeEach(async () => {
  vi.useFakeTimers();
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await act(async () => root.render(<BrandBookPreview />));
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
});
const active = () => host.querySelector('[role="tab"][aria-selected="true"]')!.textContent;
const click = (text: string) =>
  act(async () => [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === text)!.click());
const wait = (ms: number) => act(async () => { vi.advanceTimersByTime(ms); });

describe("aperçu de la page d'accueil", () => {
  it("ne présente aucune marque réelle et le dit", () => {
    const data = readFileSync("src/data/previewBrands.ts", "utf8");
    expect(data).not.toMatch(/unicef|burger|caen/i);
    expect(host.textContent).toContain("marques fictives");
  });

  it("montre un couple de couleurs réellement lisible pour chaque marque", () => {
    for (const b of PREVIEW_BRANDS) {
      expect(getContrastRatio(b.colors[b.pair.bg].hex, b.colors[b.pair.fg].hex), b.name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("commence par les couleurs, puis avance seul", async () => {
    expect(active()).toBe("Couleurs");
    await wait(5500);
    expect(active()).toBe("Typographie");
  });

  it("repart pour un tour complet quand on change de marque", async () => {
    await wait(5000);
    await click("Restauration");
    expect(host.textContent).toContain("Braise & Mil");
    await wait(1000);
    expect(active()).toBe("Couleurs");
  });

  it("s'arrête quand le visiteur choisit une section", async () => {
    await click("Logo");
    await wait(20000);
    expect(active()).toBe("Logo");
  });
});
