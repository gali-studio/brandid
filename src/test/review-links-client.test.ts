import { describe, it, expect, vi } from "vitest";

// Client dont les méthodes dépendent de `this`, comme le vrai SupabaseClient.
vi.mock("@/integrations/supabase/client", () => {
  class FakeClient {
    rest = { rows: [{ id: "l1", reviewer_name: "Client" }] };
    from(_table: string) {
      const rows = this.rest.rows;
      return { select: () => ({ eq: () => ({ order: async () => ({ data: rows, error: null }) }) }) };
    }
    async rpc(fn: string) {
      return { data: this.rest ? { id: "l1", token: "t", fn } : null, error: null };
    }
  }
  return { supabase: new FakeClient() };
});

import { createReviewLink, listReviewLinks } from "@/lib/review";

describe("Appels au client Supabase depuis la revue", () => {
  it("liste les liens de revue sans perdre le contexte du client", async () => {
    expect(await listReviewLinks("bb")).toHaveLength(1);
  });
  it("crée un lien de revue sans perdre le contexte du client", async () => {
    expect(await createReviewLink("bb", "Client", "c@exemple.test")).toMatchObject({ id: "l1", token: "t" });
  });
});
