// Envoie à l'agence les réponses de son client, regroupées. Tâche planifiée, sans session :
// la fonction ne reçoit aucune donnée et n'envoie que ce que la base désigne (review_emails_claim).
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildEmail, type Due } from "./logic.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const key = Deno.env.get("RESEND_API_KEY");
  // Sans clé, rien n'est marqué comme envoyé.
  if (!key) return Response.json({ skipped: "no_key" });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await supabase.rpc("review_emails_claim");
  if (error) return new Response("error", { status: 500 });

  let sent = 0;
  for (const due of (data ?? []) as Due[]) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `review-${due.ids[0]}-${due.ids.length}`,
      },
      body: JSON.stringify(buildEmail(due, Deno.env.get("MAIL_FROM") || undefined, Deno.env.get("APP_URL") || undefined)),
    }).catch(() => null);
    if (res?.ok) sent++;
    else {
      console.error("Email de revue refusé", res?.status ?? "réseau");
      await supabase.rpc("review_emails_release", { p_ids: due.ids });
    }
  }
  return Response.json({ sent });
});
