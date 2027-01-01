/**
 * Tests d'accès de la phase 1 (spec, lot 1.5) : ce qu'un visiteur sans compte peut
 * et ne peut pas faire avec la clé publique. Ils interrogent la base de production
 * en lecture seule et sans effet de bord.
 * Lancement : bun run test:security (SECURITY_TESTS=1).
 * Optionnel : BRANDID_TEST_TOKEN = jeton d'un lien publié non protégé.
 */
import { describe, it, expect, beforeAll } from "vitest";

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const RUN = !!process.env.SECURITY_TESTS && !!URL && !!KEY;
const TEST_TOKEN = process.env.BRANDID_TEST_TOKEN;

const headers = () => ({
  apikey: KEY!,
  Authorization: `Bearer ${KEY}`,
  "Content-Type": "application/json",
});

async function selectAnon(table: string) {
  const res = await fetch(`${URL}/rest/v1/${table}?select=*&limit=1`, { headers: headers() });
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}

async function rpcAnon(fn: string, args: Record<string, unknown>) {
  const res = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(args),
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}

const CONTENT_TABLES = [
  "brand_books",
  "chapters",
  "sections",
  "section_blocks",
  "publication_configs",
  "assets",
  "comments",
  "licences",
  "payments",
  "subscriptions",
  "workspaces",
];

describe.skipIf(!RUN)("Sécurité — visiteur sans compte (clé publique)", () => {
  it.each(CONTENT_TABLES)("ne lit aucune ligne de %s", async (table) => {
    const { status, body } = await selectAnon(table);
    if (status === 200) expect(body).toEqual([]);
    else expect([401, 403, 404]).toContain(status);
  });

  it.each(["publication_unlocks", "publication_unlock_attempts"])(
    "n'a aucun droit sur %s",
    async (table) => {
      const { status } = await selectAnon(table);
      expect([401, 403]).toContain(status);
    },
  );

  // PR-02 et PR-03 (appliquées en production le 27 déc. 2026) : anon n'a aucun droit direct
  // sur ces tables. Le refus (401) est exigé, pas seulement « 0 ligne ».
  describe.each([
    {
      lot: "PR-02",
      tables: [
        "brand_books",
        "chapters",
        "sections",
        "section_blocks",
        "assets",
        "publication_configs",
        "subscriptions",
      ],
    },
    {
      lot: "PR-03",
      tables: [
        "access_sessions",
        "brand_book_changelog",
        "brand_book_invitations",
        "brand_score_history",
        "comments",
        "email_send_log",
        "email_send_state",
        "email_unsubscribe_tokens",
        "live_cdn_links",
        "notifications",
        "profiles",
        "session_section_views",
        "suppressed_emails",
        "workspace_members",
        "workspaces",
      ],
    },
  ])("droits retirés à anon ($lot)", ({ tables }) => {
    let results: Record<string, Awaited<ReturnType<typeof selectAnon>>> = {};

    beforeAll(async () => {
      results = Object.fromEntries(
        await Promise.all(tables.map(async (t) => [t, await selectAnon(t)] as const)),
      );
    });

    it.for(tables)("refuse la lecture de %s", (table) => {
      expect(results[table].status).toBe(401);
      expect(results[table].body?.code).toBe("42501");
    });
  });

  it.each([
    ["enqueue_email", { queue_name: "security_test", payload: {} }],
    ["read_email_batch", { queue_name: "security_test", batch_size: 0, vt: 0 }],
    ["delete_email", { queue_name: "security_test", message_id: -1 }],
    ["move_to_dlq", { source_queue: "security_test", dlq_name: "security_test", message_id: -1, payload: {} }],
    ["grant_beta_licence", { p_brand_book_id: "00000000-0000-0000-0000-000000000000", p_months: 1 }],
    ["has_publish_licence", { p_brand_book_id: "00000000-0000-0000-0000-000000000000" }],
    ["activate_licence", { p_brand_book_id: "00000000-0000-0000-0000-000000000000", p_duration: "1 year" }],
    ["payment_create", { p_user: "00000000-0000-0000-0000-000000000000", p_brand_book_id: "00000000-0000-0000-0000-000000000000", p_method: "wave", p_test: true }],
    ["payment_settle", { p_id: "00000000-0000-0000-0000-000000000000", p_success: true }],
    ["payments_claim", {}],
    ["admin_record_payment", { p_brand_book_id: "00000000-0000-0000-0000-000000000000", p_reference: "test" }],
    ["get_brand_book_by_publication_token", { p_token: "x" }],
    ["get_public_brand_book", { p_share_token: "x" }],
  ])("ne peut pas exécuter %s", async (fn, args) => {
    const { status } = await rpcAnon(fn, args);
    expect([401, 403, 404]).toContain(status);
  });

  it("get_public_content refuse un jeton inconnu", async () => {
    const { status, body } = await rpcAnon("get_public_content", { p_token: "jeton-inexistant" });
    expect(status).toBe(200);
    expect(body).toEqual({ error: "not_found" });
  });

  it("ne peut pas lire l'email de contact d'une agence dans la table", async () => {
    const res = await fetch(`${URL}/rest/v1/workspaces?select=contact_email&limit=1`, { headers: headers() });
    expect(res.status).toBe(401);
  });

  it("ne peut pas lister les fichiers du bucket assets", async () => {
    const res = await fetch(`${URL}/storage/v1/object/list/assets`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ prefix: "", limit: 10 }),
    });
    const body = await res.json().catch(() => null);
    if (res.status === 200) expect(body).toEqual([]);
    else expect([400, 401, 403]).toContain(res.status);
  });

  it("verify-publication-password refuse un jeton inconnu", async () => {
    const res = await fetch(`${URL}/functions/v1/verify-publication-password`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ token: "jeton-inexistant", password: "x" }),
    });
    const body = await res.json().catch(() => null);
    expect(body?.ok).toBe(false);
    expect(body?.unlock_token).toBeUndefined();
  });

  // Lot 4.3a (revue client), appliqué en production le 27 déc. 2026.
  it.for(["review_links", "review_actions"])("n'a aucun droit sur %s", async (table) => {
    const { status, body } = await selectAnon(table);
    expect(status).toBe(401);
    expect(body?.code).toBe("42501");
  });

  it.for([
    ["get_review_content", { p_token: "0".repeat(48) }],
    ["add_review_comment", { p_token: "0".repeat(48), p_section_id: "00000000-0000-0000-0000-000000000000", p_body: "test" }],
    ["set_review_decision", { p_token: "0".repeat(48), p_section_id: "00000000-0000-0000-0000-000000000000", p_decision: "approved" }],
  ] as const)("%s refuse un jeton de revue inconnu", async ([fn, args]) => {
    const { status, body } = await rpcAnon(fn, args);
    expect(status).toBe(200);
    expect(body).toEqual({ error: "not_found" });
  });

  it.for([
    ["create_review_link", { p_brand_book_id: "00000000-0000-0000-0000-000000000000", p_reviewer_name: "x", p_reviewer_email: "x@x.co" }],
    ["revoke_review_link", { p_id: "00000000-0000-0000-0000-000000000000" }],
    ["admin_record_pack_payment", { p_offer: "unit", p_reference: "test", p_brand_book_ids: [] }],
    ["admin_assign_pack_seat", { p_payment_id: "00000000-0000-0000-0000-000000000000", p_brand_book_id: "00000000-0000-0000-0000-000000000000" }],
    ["admin_list_open_packs", {}],
    ["admin_last_activation", { p_brand_book_id: "00000000-0000-0000-0000-000000000000" }],
    ["admin_cancel_activation", { p_brand_book_id: "00000000-0000-0000-0000-000000000000", p_reason: "test" }],
  ] as const)("ne peut pas exécuter %s", async ([fn, args]) => {
    const { status } = await rpcAnon(fn, args);
    expect([401, 403]).toContain(status);
  });

  it.skipIf(!TEST_TOKEN)("un lien publié renvoie le contenu sans aucun hachage", async () => {
    const { status, body } = await rpcAnon("get_public_content", { p_token: TEST_TOKEN });
    expect(status).toBe(200);
    expect(Object.keys(body).sort()).toEqual(["brand_book", "chapters", "config"]);
    expect(JSON.stringify(body)).not.toContain("password_hash");
  });
});
