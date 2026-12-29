import { describe, expect, it } from "vitest";
import { ASSET_ACCEPT, MAX_UPLOAD_BYTES, assetStoragePath, rejectionMessage } from "@/lib/uploadRules";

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

describe("chemin de stockage d'un fichier", () => {
  it("le retrouve depuis l'adresse publique", () => {
    expect(assetStoragePath("https://x.supabase.co/storage/v1/object/public/assets/u1/w/b/1-mon%20logo.png?v=2")).toBe("u1/w/b/1-mon logo.png");
  });

  it("ne supprime rien pour une adresse extérieure ou absente", () => {
    expect(assetStoragePath("https://exemple.com/logo.png")).toBeNull();
    expect(assetStoragePath(null)).toBeNull();
  });
});
