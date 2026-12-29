import { describe, expect, it } from "vitest";
import { ASSET_ACCEPT, MAX_UPLOAD_BYTES, rejectionMessage } from "@/lib/uploadRules";

describe("règles d'envoi des fichiers", () => {
  it("plafonne à 50 Mo", () => expect(MAX_UPLOAD_BYTES).toBe(52428800));

  it("n'accepte que les formats annoncés", () => {
    expect(Object.values(ASSET_ACCEPT).flat().sort()).toEqual([".gif", ".jpeg", ".jpg", ".pdf", ".png", ".svg", ".webp"]);
    expect(Object.keys(ASSET_ACCEPT)).not.toContain("image/*");
  });

  it("explique chaque refus en français", () => {
    expect(rejectionMessage("film.mov", "file-invalid-type")).toContain("format non accepté");
    expect(rejectionMessage("guide.pdf", "file-too-large")).toBe("guide.pdf : fichier trop lourd (50 Mo maximum)");
    expect(rejectionMessage("x.png", "autre")).toBe("x.png : envoi impossible");
  });
});
