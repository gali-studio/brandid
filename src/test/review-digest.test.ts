import { describe, it, expect } from "vitest";
import { buildEmail } from "../../supabase/functions/review-digest/logic";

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
