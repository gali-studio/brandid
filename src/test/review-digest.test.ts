import { describe, it, expect } from "vitest";
import { buildEmail, buildSystemEmail, type SystemDue } from "../../supabase/functions/review-digest/logic";

const due = { email: "agence@example.test", slug: "ma-marque", brand_name: "Ma marque", ids: ["1"], titles: ["Awa a validé « Logo »"] };

describe("email des réponses du client", () => {
  it("annonce une réponse et mène au brand book", () => {
    const m = buildEmail(due);
    expect(m.subject).toBe("Ma marque : votre client a répondu");
    expect(m.to).toEqual(["agence@example.test"]);
    expect(m.text).toContain("https://brandid.online/brand/ma-marque?commentaires=1");
  });

  it("échappe le nom saisi pour le client et garde l'objet sur une ligne", () => {
    const m = buildEmail({ ...due, brand_name: "A\r\nBcc: x@y.z", titles: ['<a href="http://x">Clic</a> a commenté « Logo »'] });
    expect(m.subject).not.toMatch(/[\r\n]/);
    expect(m.html).not.toContain('<a href="http://x">');
  });

  it("limite la liste aux 15 réponses les plus récentes", () => {
    const m = buildEmail({ ...due, titles: Array.from({ length: 20 }, (_, i) => `Réponse ${i + 1}.`) });
    expect(m.subject).toContain("20 réponses");
    expect(m.text).toContain("Réponse 20.");
    expect(m.text).not.toContain("Réponse 5.");
  });
});

describe("emails de compte et de licence", () => {
  const data = { slug: "ma-marque", brand: "Ma <marque>", end: "2027-03-02T12:00:00Z", amount: 35000, reference: "F-001" };
  const mail = (kind: SystemDue["kind"], beta = false) => buildSystemEmail({ key: "k", kind, email: "agence@example.test", data: { ...data, beta } });

  it("couvre chaque cas avec un bouton vers le site et sans HTML injecté", () => {
    for (const kind of ["deletion", "beta", "paid", "exp30", "exp7", "expired"] as const) {
      const m = mail(kind);
      expect(m.html).toContain('href="https://brandid.online/');
      expect(m.html).not.toContain("<marque>");
    }
  });

  it("donne les dates et le montant en français", () => {
    expect(mail("paid").text).toMatch(/35\s000 F CFA/);
    expect(mail("exp30").subject).toContain("la licence se termine le 2 mars 2027");
    expect(mail("expired").text).toContain("17 mars 2027");
    expect(mail("expired", true).subject).toContain("l'accès bêta est échu");
  });

  it("annonce que tout est validé avec le bouton Publier", () => {
    const m = buildEmail({ ...due, titles: ["Awa a validé « Logo »", "Awa a validé toutes les sections. Vous pouvez publier."] });
    expect(m.subject).toBe("Ma marque : tout est validé");
    expect(m.text).toContain("?publier=1");
  });
});
