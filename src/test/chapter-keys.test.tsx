import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useChapterKeys } from "@/hooks/useChapterKeys";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const jump = vi.fn();
const Probe = () => { useChapterKeys(13, jump); return null; };
const press = (key: string, code = `Digit${key}`) => act(() => { window.dispatchEvent(new KeyboardEvent("keydown", { key, code })); });
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  vi.useFakeTimers();
  jump.mockClear();
  root = createRoot(document.createElement("div"));
  act(() => root.render(<Probe />));
});
afterEach(() => { act(() => root.unmount()); vi.useRealTimers(); });

describe("raccourci de chapitre", () => {
  it("attend la suite après « 1 », puis va au chapitre 13", () => {
    press("1");
    expect(jump).not.toHaveBeenCalled();
    press("3");
    expect(jump).toHaveBeenCalledWith(12);
  });

  it("va au chapitre 1 après une pause, et tout de suite au 5", () => {
    press("1");
    act(() => { vi.advanceTimersByTime(800); });
    expect(jump).toHaveBeenLastCalledWith(0);
    press("5");
    expect(jump).toHaveBeenLastCalledWith(4);
  });

  it("ignore un panneau fermé, pas une fenêtre ouverte", () => {
    const dialog = document.body.appendChild(document.createElement("div"));
    dialog.setAttribute("role", "dialog");
    press("5");
    expect(jump).not.toHaveBeenCalled();
    dialog.setAttribute("aria-hidden", "true");
    press("5");
    expect(jump).toHaveBeenCalledWith(4);
    dialog.remove();
  });

  it("répond à la rangée AZERTY sans Maj", () => {
    press("(", "Digit5");
    expect(jump).toHaveBeenCalledWith(4);
  });
});
