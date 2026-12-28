import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FirstSteps from "@/components/onboarding/FirstSteps";
import GuidedTour from "@/components/onboarding/GuidedTour";
import { firstSteps } from "@/lib/firstSteps";
import { replayTour, tourSeen } from "@/lib/tours";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | undefined;
let host: HTMLElement | undefined;
const render = async (ui: React.ReactElement) => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(<MemoryRouter>{ui}</MemoryRouter>));
};
beforeEach(() => window.localStorage.clear());
afterEach(() => { act(() => root?.unmount()); host?.remove(); document.body.innerHTML = ""; vi.useRealTimers(); vi.restoreAllMocks(); });

const none = { brands: 0, blocks: 0, reviews: 0, published: 0 };

describe("premiers pas", () => {
  it("coche chaque étape d'après ce qui existe", () => {
    expect(firstSteps(none).map((s) => s.done)).toEqual([false, false, false, false]);
    expect(firstSteps({ brands: 1, blocks: 2, reviews: 0, published: 0 }, "kora").map((s) => s.done)).toEqual([true, true, false, false]);
  });
  it("mène à l'étape en cours et disparaît une fois tout fait", async () => {
    await render(<FirstSteps state={{ ...none, brands: 1 }} slug="kora" />);
    expect(host!.querySelector('[aria-current="step"]')?.textContent).toContain("Remplissez une section");
    expect(host!.querySelector("a")?.getAttribute("href")).toBe("/brand/kora");
    await act(async () => root!.render(<MemoryRouter><FirstSteps state={{ brands: 1, blocks: 1, reviews: 1, published: 1 }} slug="kora" /></MemoryRouter>));
    expect(host!.textContent).toBe("");
  });
  it("reste masqué après « Masquer »", async () => {
    await render(<FirstSteps state={none} />);
    await act(async () => (host!.querySelector('[aria-label="Masquer les premiers pas"]') as HTMLElement).click());
    expect(host!.textContent).toBe("");
  });
});

describe("visite guidée", () => {
  const visible = () => vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 10, left: 10, right: 60, bottom: 40, width: 50, height: 30, x: 10, y: 10, toJSON: () => ({}) });
  const dialog = () => document.querySelector('[role="dialog"]');
  Element.prototype.scrollIntoView = () => {};

  it("s'ouvre une seule fois, passe les outils absents et se rejoue", async () => {
    vi.useFakeTimers();
    visible();
    await render(<><button data-tour="nouvelle-marque">a</button><button data-tour="recherche">b</button><GuidedTour id="tableau" ready /></>);
    await act(async () => { vi.advanceTimersByTime(700); });
    expect(dialog()?.textContent).toContain("1 sur 2");
    await act(async () => { window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
    expect(dialog()).toBeNull();
    expect(tourSeen("tableau")).toBe(true);
    await act(async () => replayTour());
    expect(dialog()).not.toBeNull();
  });
});
