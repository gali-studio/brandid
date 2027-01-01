// Envoie les emails de BrandID : réponses des clients (regroupées), compte et licences. Tâche planifiée, sans session :
// la fonction ne reçoit aucune donnée et n'envoie que ce que la base désigne (review_emails_claim, system_emails_claim).
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildEmail, buildSystemEmail, type Due, type SystemDue } from "./logic.ts";

async function send(key: string, idempotency: string, message: unknown) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": idempotency },
    body: JSON.stringify(message),
  }).catch(() => null);
  if (!res?.ok) console.error("Email refusé", res?.status ?? "réseau");
  return !!res?.ok;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const key = Deno.env.get("RESEND_API_KEY");
  // Sans clé, rien n'est marqué comme envoyé.
  if (!key) return Response.json({ skipped: "no_key" });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const from = Deno.env.get("MAIL_FROM") || undefined;
  const site = Deno.env.get("APP_URL") || undefined;
  let sent = 0;

  const replies = await supabase.rpc("review_emails_claim");
  for (const due of (replies.data ?? []) as Due[]) {
    if (await send(key, `review-${due.ids[0]}-${due.ids.length}`, buildEmail(due, from, site))) sent++;
    else await supabase.rpc("review_emails_release", { p_ids: due.ids });
  }

  const system = await supabase.rpc("system_emails_claim");
  for (const due of (system.data ?? []) as SystemDue[]) {
    if (await send(key, due.key, buildSystemEmail(due, from, site))) sent++;
    else await supabase.rpc("system_emails_release", { p_key: due.key });
  }

  if (replies.error || system.error) return new Response("error", { status: 500 });
  return Response.json({ sent });
});
