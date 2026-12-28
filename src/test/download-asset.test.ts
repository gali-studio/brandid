import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadAsset } from "@/lib/downloadAsset";

describe("téléchargement d'un fichier de la marque", () => {
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it("télécharge le contenu sous le nom et l'extension du fichier", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<svg/>")));
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { names.push(this.download); });
    await downloadAsset({ name: "Logo principal", format: "SVG", file_url: "https://x.test/a.svg" });
    await downloadAsset({ name: "logo.svg", format: "svg", file_url: "https://x.test/a.svg" });
    expect(names).toEqual(["Logo principal.svg", "logo.svg"]);
  });

  it("signale un fichier absent ou refusé, sans annoncer de succès", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 404 })));
    await expect(downloadAsset({ name: "a", format: "svg", file_url: null })).rejects.toThrow();
    await expect(downloadAsset({ name: "a", format: "svg", file_url: "https://x.test/a.svg" })).rejects.toThrow("404");
  });
});
