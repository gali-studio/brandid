import { describe, expect, it } from "vitest";
import { composePhone, parsePhone } from "@/lib/phone";

describe("numéro de téléphone", () => {
  it("reconnaît un numéro déjà enregistré", () => {
    expect(parsePhone("+2250787857340")).toEqual({ code: "CI", local: "0787857340" });
    expect(parsePhone("00 33 6 12 34 56 78")).toEqual({ code: "FR", local: "612345678" });
    expect(parsePhone("0787857340")).toEqual({ code: "CI", local: "0787857340" });
    expect(parsePhone("+1 514 555 0100")).toEqual({ code: "AUTRE", local: "+1 514 555 0100" });
  });

  it("garde le 0 en Côte d'Ivoire et le retire en France", () => {
    expect(composePhone("CI", "07 87 85 73 40")).toBe("+225 0787857340");
    expect(composePhone("FR", "06 12 34 56 78")).toBe("+33 612345678");
    expect(composePhone("CI", "  ")).toBe("");
    expect(composePhone("AUTRE", "+1 514 555 0100")).toBe("+1 514 555 0100");
  });
});
