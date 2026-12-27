import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ rows: [] as any[], inserts: 0 }));

vi.mock("@/integrations/supabase/client", () => {
  const query = () => {
    let patch: any = null;
    const q: any = {
      select: () => q, is: () => q, order: () => q, limit: () => q, eq: () => q,
      update: (p: any) => ((patch = p), q),
      insert: (p: any) => {
        db.inserts += 1;
        db.rows.push({ id: `p${db.inserts}`, token: `jeton${db.inserts}`, password_hash: null, expires_at: null, ...p });
        return q;
      },
      maybeSingle: async () => ({ data: db.rows.at(-1) ?? null, error: null }),
      single: async () => {
        if (patch) Object.assign(db.rows.at(-1), patch);
        return { data: db.rows.at(-1), error: null };
      },
    };
    return q;
  };
  return {
    supabase: {
      from: query,
      functions: { invoke: async (_: string, { body }: any) => ({ data: { hash: `h(${body.password})` }, error: null }) },
    },
  };
});

import { endOfDay, savePublication, toDateInput, validateOptions } from "@/lib/publication";

const open = { usePassword: false, password: "", expiresOn: "" };

describe("Publication d'un brand book", () => {
  beforeEach(() => {
    db.rows = [];
    db.inserts = 0;
  });

  it("garde le même lien d'une mise à jour à l'autre", async () => {
    const first = await savePublication("bb", open);
    const second = await savePublication("bb", { ...open, expiresOn: "2099-01-01" });
    expect(second.token).toBe(first.token);
    expect(db.inserts).toBe(1);
  });

  it("conserve le mot de passe quand il n'est pas ressaisi", async () => {
    await savePublication("bb", { ...open, usePassword: true, password: "abc" });
    await savePublication("bb", { ...open, usePassword: true, expiresOn: "2099-01-01" });
    expect(db.rows[0].password_hash).toBe("h(abc)");
  });

  it("retire le mot de passe seulement sur demande", async () => {
    await savePublication("bb", { ...open, usePassword: true, password: "abc" });
    expect((await savePublication("bb", open)).protected).toBe(false);
  });

  it("refuse une protection sans mot de passe et une date passée", async () => {
    await expect(savePublication("bb", { ...open, usePassword: true })).rejects.toThrow(/mot de passe/);
    expect(validateOptions({ ...open, expiresOn: "2020-01-01" }, null)).toMatch(/à venir/);
    expect(db.inserts).toBe(0);
  });

  it("convertit la date sans décalage de jour", () => {
    expect(toDateInput(endOfDay("2027-03-02"))).toBe("2027-03-02");
  });
});
