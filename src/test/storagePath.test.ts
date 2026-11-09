import { describe, it, expect, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: vi.fn(async () => ({ data: { session: { user: { id: "user-123" } } } })),
    },
  },
}));

import { userAssetPath } from "@/lib/storagePath";

describe("userAssetPath", () => {
  it("préfixe le chemin par l'identifiant de l'utilisateur", async () => {
    expect(await userAssetPath("blocks/s1/b1-logo.png")).toBe("user-123/blocks/s1/b1-logo.png");
  });

  it("normalise accents, espaces et caractères spéciaux", async () => {
    expect(await userAssetPath("dodont/b1/do-1-Logo Fraîch'Tea (v2).png")).toBe(
      "user-123/dodont/b1/do-1-Logo-Fraich-Tea--v2-.png",
    );
  });
});
