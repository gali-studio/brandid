import { describe, expect, it } from "vitest";
import { footerText, versionCode } from "@/lib/printFooter";
import { licenceLabel } from "@/lib/licence";

const doc = (text: string) => [{ title: "Identité", sections: [{ title: "Vision", blocks: [{ block_type: "text", content: { text } }] }] }];

describe("pied de page du PDF", () => {
  it("change de version quand le contenu change", () => {
    expect(versionCode(doc("a"))).toMatch(/^[0-9A-F]{6}$/);
    expect(versionCode(doc("a"))).toBe(versionCode(doc("a")));
    expect(versionCode(doc("a"))).not.toBe(versionCode(doc("b")));
  });

  it("nomme le document, la version, la personne et le moment", () => {
    const text = footerText("SCOPTIVA", "AB12CD", "Awa Koné", new Date(2027, 0, 1, 14, 32));
    expect(text).toBe("SCOPTIVA · Brand book · Version AB12CD · Téléchargé par Awa Koné le 1 janvier 2027 à 14:32");
  });
});

describe("licence dans la liste des marques", () => {
  const now = Date.parse("2027-01-01T12:00:00Z");
  it("donne l'échéance ou son absence", () => {
    expect(licenceLabel(null, now).text).toBe("Aucune");
    expect(licenceLabel({ status: "beta", period_end: "2027-04-01T12:00:00Z" }, now).text).toBe("Jusqu'au 1 avr. 2027");
    expect(licenceLabel({ status: "active", period_end: "2026-12-28T12:00:00Z" }, now).text).toBe("Échue le 28 déc. 2026");
    expect(licenceLabel({ status: "active", period_end: "2026-11-01T12:00:00Z" }, now).text).toBe("Expirée le 1 nov. 2026");
  });
});
