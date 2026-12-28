import { describe, expect, it } from "vitest";
import { GRACE_DAYS, licenceState, type Licence } from "@/lib/licence";
import migration from "../../supabase/migrations/20261228060000_pr_11_delai_grace.sql?raw";

const now = Date.parse("2027-03-10T12:00:00Z");
const at = (days: number, status: Licence["status"] = "beta") =>
  licenceState({ status, period_end: new Date(now + days * 86_400_000).toISOString() }, now);

describe("échéance d'une licence (D41)", () => {
  it("prévient 30 jours avant, garde le lien 15 jours, puis le coupe", () => {
    expect(at(31)?.state).toBe("ok");
    expect(at(30)?.state).toBe("soon");
    expect(at(-1)?.state).toBe("grace");
    expect(at(-14.9)?.state).toBe("grace");
    expect(at(-15)?.state).toBe("cut");
    expect(licenceState(null, now)).toBeNull();
  });

  it("coupe tout de suite un accès retiré par l'administrateur", () => {
    expect(at(0, "expired")?.state).toBe("cut");
  });

  it("applique la même durée que le serveur", () => {
    expect(migration).toContain(`l.period_end + interval '${GRACE_DAYS} days' > now()`);
  });
});
