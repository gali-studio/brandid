// Attribution d'une licence bêta à un brand book (spec phase 1, lot 1.3).
// Réservée aux emails listés dans le secret ADMIN_EMAILS (séparés par des virgules).
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!jwt) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: userRes, error: userErr } = await supabase.auth.getUser(jwt);
    const email = userRes?.user?.email?.toLowerCase();
    if (userErr || !email) return json({ error: "Unauthorized" }, 401);

    const admins = (Deno.env.get("ADMIN_EMAILS") || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (!admins.includes(email)) return json({ error: "Forbidden" }, 403);

    const body = await req.json().catch(() => ({}));
    const brandBookId = typeof body.brand_book_id === "string" ? body.brand_book_id : "";
    const months = Number.isInteger(body.months) ? body.months : 4;
    if (!/^[0-9a-f-]{36}$/i.test(brandBookId)) return json({ error: "brand_book_id invalide" }, 400);
    if (months < 1 || months > 12) return json({ error: "months doit être compris entre 1 et 12" }, 400);

    const { data, error } = await supabase.rpc("grant_beta_licence", {
      p_brand_book_id: brandBookId,
      p_months: months,
    });
    if (error) return json({ error: error.message }, 400);

    return json({ ok: true, licence: data });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
