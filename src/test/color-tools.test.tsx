import { describe, it, expect, vi } from "vitest";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { parseHex, parseRgb, approxCmyk, suggestColorName, readableVariant, simulateVision } from "@/lib/color-tools";
import { getContrastRatio } from "@/lib/color-utils";
import ColorBlockPro from "@/components/blocks/ColorBlockPro";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(node: ReactNode) {
  const container = document.body.appendChild(document.createElement("div"));
  act(() => createRoot(container).render(node));
  return container;
}

describe("outils couleur", () => {
  it("lit les codes saisis et refuse les codes incomplets", () => {
    expect(parseHex(" 1e3a8a ")).toBe("#1E3A8A");
    expect(parseHex("#abc")).toBe("#AABBCC");
    expect(parseHex("#1E3A")).toBeNull();
    expect(parseRgb("rgb(241, 196, 15)")).toBe("#F1C40F");
    expect(parseRgb("300 0 0")).toBeNull();
  });

  it("propose un nom, un CMJN indicatif et une variante lisible", () => {
    expect(suggestColorName("#F0C310")).toBe("Jaune soleil");
    expect(approxCmyk("#000000")).toBe("0 0 0 100");
    const variant = readableVariant("#F1C40F", "#FFFFFF")!;
    expect(getContrastRatio(variant, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(readableVariant("#1E3A8A", "#FFFFFF")).toBeNull();
  });

  it("simule le daltonisme sans toucher au noir ni au blanc", () => {
    for (const hex of ["#000000", "#FFFFFF"]) expect(simulateVision(hex, "deuteranopia")).toBe(hex);
    expect(simulateVision("#27AE60", "protanopia")).not.toBe("#27AE60");
  });

  it("applique un HEX saisi dans la palette, seulement quand il est complet", () => {
    const onChange = vi.fn();
    const container = mount(<ColorBlockPro content={{ colors: [{ name: "Bleu", hex: "#3B82F6" }] }} canEdit onChange={onChange} />);
    const input = container.querySelector<HTMLInputElement>('input[aria-label="Code HEX de Bleu"]')!;
    const type = (value: string) => act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => input.focus());
    type("#1E3");
    expect(onChange).not.toHaveBeenCalled();
    type("#1E3A8A");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ colors: [{ name: "Bleu", hex: "#1E3A8A" }] }));
  });

  it("montre au lecteur les paires lisibles, sans les outils de saisie", () => {
    const container = mount(<ColorBlockPro content={{ colors: [{ name: "Bleu", hex: "#1E3A8A" }, { name: "Jaune", hex: "#F1C40F" }] }} canEdit={false} onChange={() => {}} />);
    expect(container.textContent).toContain("Paires lisibles de la palette");
    expect(container.textContent).not.toContain("Régler la couleur");
    expect(container.textContent).not.toContain("Vue par les daltoniens");
  });
});
