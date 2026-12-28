// Paiement d'une licence par Jèko (T24). Une seule fonction, trois entrées :
//   POST /jeko            { action: "create" | "status" }   agence connectée
//   POST /jeko/webhook    notification Jèko, signée
//   POST /jeko/reconcile  tâche planifiée ; sans secret car chaque vérification est réservée et espacée en base
// Secrets : JEKO_API_KEY, JEKO_API_KEY_ID, JEKO_STORE_ID, JEKO_WEBHOOK_SECRET.
// JEKO_MODE vaut « live » pour vendre ; toute autre valeur garde le mode test (administrateurs, 100 F).
import { createClient } from "npm:@supabase/supabase-js@2";
import { ABANDON_AFTER_MS, buildRequest, JEKO_API, readOutcome, safeRedirect, validSignature } from "./logic.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const env = (name: string) => Deno.env.get(name) ?? "";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const db = () => createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
type Db = ReturnType<typeof db>;

async function jeko(path: string, body?: unknown) {
  const res = await fetch(`${JEKO_API}${path}`, {
    method: body ? "POST" : "GET",
    headers: { "X-API-KEY": env("JEKO_API_KEY"), "X-API-KEY-ID": env("JEKO_API_KEY_ID"), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Jèko ${res.status}`);
  return await res.json();
}

/** Seule porte vers l'activation : l'état est toujours relu chez Jèko. */
async function verify(supabase: Db, p: { id: string; provider_transaction_id: string; amount_xof: number; created_at: string }): Promise<string> {
  const outcome = readOutcome(await jeko(`/payment_requests/${encodeURIComponent(p.provider_transaction_id)}`), {
    id: p.id,
    amount_xof: p.amount_xof,
    storeId: env("JEKO_STORE_ID"),
  });
  if (outcome.state === "mismatch") {
    // L'argent a peut-être été reçu : on ne refuse pas, on signale pour un contrôle humain.
    console.error("Paiement à contrôler", p.id, outcome.reason);
    await supabase.from("payments").update({ failure_reason: `mismatch_${outcome.reason}` }).eq("id", p.id);
    return "pending";
  }
  const abandoned = outcome.state === "pending" && Date.now() - new Date(p.created_at).getTime() > ABANDON_AFTER_MS;
  if (outcome.state === "pending" && !abandoned) return "pending";
  const { data, error } = await supabase.rpc("payment_settle", {
    p_id: p.id,
    p_success: outcome.state === "success",
    p_reason: outcome.state === "error" ? outcome.reason : abandoned ? "ABANDONED" : null,
  });
  if (error) throw error;
  return data as string;
}

async function claim(supabase: Db, id: string | null) {
  const { data, error } = await supabase.rpc("payments_claim", { p_id: id });
  if (error) throw error;
  return data ?? [];
}

async function webhook(req: Request) {
  const raw = await req.text();
  if (!(await validSignature(raw, req.headers.get("Jeko-Signature"), env("JEKO_WEBHOOK_SECRET")))) {
    return json({ error: "Invalid signature" }, 401);
  }
  if (req.headers.get("Jeko-Event") !== "TRANSACTION_COMPLETED") return json({ ok: true });
  // Le corps contient le nom et le numéro du payeur : seule notre référence est lue, rien n'est enregistré.
  const event = JSON.parse(raw);
  const id = event?.transactionDetails?.reference;
  if (event?.transactionType !== "payment" || typeof id !== "string" || !UUID.test(id)) return json({ ok: true });
  const supabase = db();
  for (const p of await claim(supabase, id)) await verify(supabase, p);
  return json({ ok: true });
}

async function reconcile() {
  const supabase = db();
  let checked = 0;
  for (const p of await claim(supabase, null)) {
    try {
      await verify(supabase, p);
      checked++;
    } catch (e) {
      console.error("Rapprochement", p.id, (e as Error).message);
    }
  }
  return json({ checked });
}

async function create(supabase: Db, userId: string, body: Record<string, unknown>) {
  if (!["JEKO_API_KEY", "JEKO_API_KEY_ID", "JEKO_STORE_ID", "JEKO_WEBHOOK_SECRET"].every(env)) return json({ error: "closed" });
  if (typeof body.brand_book_id !== "string" || !UUID.test(body.brand_book_id)) return json({ error: "forbidden" });
  const method = String(body.method ?? "");
  const { data: order, error } = await supabase.rpc("payment_create", {
    p_user: userId,
    p_brand_book_id: body.brand_book_id,
    p_method: method,
    p_test: env("JEKO_MODE") !== "live",
  });
  if (error) throw error;
  if (order.error) return json({ error: order.error });

  try {
    const res = await jeko("/payment_requests", buildRequest(order, method, env("JEKO_STORE_ID")));
    const url = safeRedirect(res?.redirectUrl);
    if (!res?.id || !url) throw new Error("Réponse Jèko incomplète");
    // Sans cet identifiant, le paiement ne pourrait plus être vérifié : on n'envoie le client qu'une fois enregistré.
    const { error: saveError } = await supabase.from("payments").update({ provider_transaction_id: res.id }).eq("id", order.id);
    if (saveError) throw saveError;
    return json({ id: order.id, url });
  } catch (e) {
    console.error("Création du paiement", order.id, (e as Error).message);
    await supabase.rpc("payment_settle", { p_id: order.id, p_success: false, p_reason: "CREATE_FAILED" });
    return json({ error: "provider" });
  }
}

async function status(supabase: Db, userId: string, body: Record<string, unknown>) {
  if (typeof body.payment_id !== "string" || !UUID.test(body.payment_id)) return json({ error: "not_found" });
  const read = () =>
    supabase.from("payments").select("status, failure_reason").eq("id", body.payment_id).eq("created_by", userId).maybeSingle();
  const { data: before } = await read();
  if (!before) return json({ error: "not_found" });
  if (before.status === "pending") {
    try {
      for (const p of await claim(supabase, body.payment_id)) await verify(supabase, p);
    } catch (e) {
      console.error("Statut", body.payment_id, (e as Error).message);
    }
  }
  const { data: after } = await read();
  return json({ status: after?.status ?? before.status, reason: after?.failure_reason ?? null });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const path = new URL(req.url).pathname.replace(/\/+$/, "");
    if (path.endsWith("/webhook")) return await webhook(req);
    if (path.endsWith("/reconcile")) return await reconcile();

    const supabase = db();
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: auth } = jwt ? await supabase.auth.getUser(jwt) : { data: null };
    if (!auth?.user) return json({ error: "Unauthorized" }, 401);
    const body = await req.json().catch(() => ({}));
    if (body.action === "create") return await create(supabase, auth.user.id, body);
    if (body.action === "status") return await status(supabase, auth.user.id, body);
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    console.error("jeko", (e as Error).message);
    return json({ error: "Internal error" }, 500);
  }
});
