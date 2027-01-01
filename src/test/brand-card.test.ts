import { describe, expect, it } from "vitest";
import { brandKind, pickLogo } from "@/lib/brandCard";

const asset = (name: string, format = "svg") => ({ name, format, file_url: `/${name}` });
const all = [asset("acme-monogramme-blanc"), asset("acme-logotype-bleu"), asset("acme-logotype-blanc")];

describe("carte de marque", () => {
  it("prend le logo blanc sur une couleur foncée, une plaque sinon", () => {
    expect(pickLogo(all, true)).toEqual({ url: "/acme-logotype-blanc", plate: null });
    expect(pickLogo(all, false)).toEqual({ url: "/acme-logotype-bleu", plate: "light" });
    expect(pickLogo([asset("logo-blanc")], false)).toEqual({ url: "/logo-blanc", plate: "dark" });
    expect(pickLogo([asset("logo", "pdf")], true)).toBeNull();
  });

  it("affiche le type et le modèle quand ils sont connus", () => {
    expect(brandKind({ type: "studio", template: "Complet" }, "saas")).toBe("Studio et agence · Modèle Complet");
    expect(brandKind(undefined, "saas")).toBe("SaaS et application");
    expect(brandKind(undefined, "")).toBe("");
  });
});
