/**
 * Tests d'accès entre deux comptes (spec phase 1, lot 1.5). Lecture seule.
 * Les identifiants viennent de l'environnement (secrets GitHub en CI), jamais du dépôt :
 *   TEST_USER_A_EMAIL, TEST_USER_A_PASSWORD, TEST_USER_B_EMAIL, TEST_USER_B_PASSWORD
 * Lancement : bun run test:security
 */
import { describe, it, expect, beforeAll } from "vitest";

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const A = { email: process.env.TEST_USER_A_EMAIL, password: process.env.TEST_USER_A_PASSWORD };
const B = { email: process.env.TEST_USER_B_EMAIL, password: process.env.TEST_USER_B_PASSWORD };
const RUN = !!process.env.SECURITY_TESTS && !!URL && !!KEY && !!A.email && !!A.password && !!B.email && !!B.password;

async function signIn(email: string, password: string) {
  const res = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json();
  if (!res.ok || !body.access_token) throw new Error(`Connexion impossible pour ${email} (${res.status})`);
  return { token: body.access_token as string, userId: body.user.id as string };
}

function as(token: string) {
  const headers = { apikey: KEY!, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  return {
    get: async (path: string) => {
      const res = await fetch(`${URL}/rest/v1/${path}`, { headers });
      return { status: res.status, body: await res.json().catch(() => null) };
    },
    patch: async (path: string, data: unknown) => {
      const res = await fetch(`${URL}/rest/v1/${path}`, {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify(data),
      });
      return { status: res.status, body: await res.json().catch(() => null) };
    },
    post: async (path: string, data: unknown) => {
      const res = await fetch(`${URL}/rest/v1/${path}`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify(data),
      });
      return { status: res.status, body: await res.json().catch(() => null) };
    },
  };
}

describe.skipIf(!RUN)("Sécurité — deux comptes connectés", () => {
  let a: ReturnType<typeof as>;
  let b: ReturnType<typeof as>;
  let bWorkspaceId: string | undefined;
  let bBrandBookIds: string[] = [];

  beforeAll(async () => {
    const sa = await signIn(A.email!, A.password!);
    const sb = await signIn(B.email!, B.password!);
    a = as(sa.token);
    b = as(sb.token);
    const ws = await b.get(`workspaces?select=id&owner_id=eq.${sb.userId}`);
    bWorkspaceId = ws.body?.[0]?.id;
    const bbs = await b.get(`brand_books?select=id`);
    bBrandBookIds = (bbs.body ?? []).map((x: { id: string }) => x.id);
  });

  it("le compte B a bien un workspace (prérequis du test)", () => {
    expect(bWorkspaceId).toBeTruthy();
  });

  it("A ne voit pas le workspace de B", async () => {
    const { body } = await a.get(`workspaces?select=id&id=eq.${bWorkspaceId}`);
    expect(body).toEqual([]);
  });

  it("A ne voit aucun brand book de B", async () => {
    if (bBrandBookIds.length === 0) return;
    const { body } = await a.get(`brand_books?select=id&id=in.(${bBrandBookIds.join(",")})`);
    expect(body).toEqual([]);
  });

  it("A ne voit ni licence ni abonnement de B", async () => {
    const lic = await a.get(`licences?select=id&workspace_id=eq.${bWorkspaceId}`);
    const sub = await a.get(`subscriptions?select=id&workspace_id=eq.${bWorkspaceId}`);
    expect(lic.body).toEqual([]);
    expect(sub.body).toEqual([]);
  });

  it("B ne peut pas modifier son propre abonnement", async () => {
    const { status, body } = await b.patch(`subscriptions?workspace_id=eq.${bWorkspaceId}`, { plan: "studio" });
    const changed = Array.isArray(body) && body.length > 0;
    expect(changed).toBe(false);
    expect([200, 401, 403]).toContain(status);
  });

  it("B ne peut pas s'attribuer une licence", async () => {
    const target = bBrandBookIds[0] ?? "00000000-0000-0000-0000-000000000000";
    const { status } = await b.post("licences", {
      brand_book_id: target,
      workspace_id: bWorkspaceId,
      status: "active",
      period_end: "2099-01-01T00:00:00Z",
    });
    expect([401, 403]).toContain(status);
  });

  it("A ne peut pas créer de lien de revue sur un brand book de B (lot 4.3a)", async () => {
    const { status, body } = await a.post("rpc/create_review_link", {
      p_brand_book_id: bBrandBookIds[0] ?? "00000000-0000-0000-0000-000000000000",
      p_reviewer_name: "Test",
      p_reviewer_email: "test@example.com",
    });
    expect(status).toBe(200);
    expect(body).toEqual({ error: "forbidden" });
  });

  it("resolve_comment refuse un commentaire inconnu ou d'un autre compte (PR-07)", async () => {
    const { status, body } = await a.post("rpc/resolve_comment", {
      p_id: "00000000-0000-0000-0000-000000000000",
      p_resolved: true,
    });
    expect(status).toBe(200);
    expect(body).toEqual({ error: "not_found" });
  });

  it("A ne peut pas lire le score d'un brand book (S6)", async () => {
    const { status } = await a.post("rpc/calc_brand_score", {
      p_brand_book_id: bBrandBookIds[0] ?? "00000000-0000-0000-0000-000000000000",
    });
    expect([401, 403, 404]).toContain(status);
  });

  it("B ne peut ni activer une licence, ni clore un paiement, ni se faire passer pour un administrateur (PR-12)", async () => {
    const bb = bBrandBookIds[0] ?? "00000000-0000-0000-0000-000000000000";
    const nul = "00000000-0000-0000-0000-000000000000";
    const calls = await Promise.all([
      b.post("rpc/activate_licence", { p_brand_book_id: bb, p_duration: "1 year" }),
      b.post("rpc/payment_settle", { p_id: nul, p_success: true }),
      b.post("rpc/payment_create", { p_user: nul, p_brand_book_id: bb, p_method: "wave", p_test: false }),
      b.post("rpc/admin_record_payment", { p_brand_book_id: bb, p_reference: "test-refuse" }),
      b.post("payments", { workspace_id: bWorkspaceId, amount_xof: 0, status: "accepted" }),
    ]);
    for (const { status } of calls) expect([401, 403, 404]).toContain(status);
  });

  it("B ne peut pas exécuter grant_beta_licence", async () => {
    const { status } = await b.post("rpc/grant_beta_licence", {
      p_brand_book_id: bBrandBookIds[0] ?? "00000000-0000-0000-0000-000000000000",
      p_months: 12,
    });
    expect([401, 403, 404]).toContain(status);
  });
});
