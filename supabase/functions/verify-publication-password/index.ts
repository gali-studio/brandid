import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import * as bcrypt from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function legacySha256(text: string): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { token, password } = await req.json();
    if (!token || typeof token !== "string" || !password || typeof password !== "string") {
      return new Response(JSON.stringify({ ok: false, error: "Bad request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (password.length > 256 || token.length > 128) {
      return new Response(JSON.stringify({ ok: false, error: "Bad request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const json = (body: Record<string, unknown>, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    // Lien actif uniquement : non révoqué, non expiré.
    const { data } = await supabase
      .from("publication_configs")
      .select("id, password_hash, expires_at, revoked_at")
      .eq("token", token)
      .maybeSingle();

    const pub = data as
      | { id: string; password_hash: string | null; expires_at: string | null; revoked_at: string | null }
      | null;
    if (
      !pub ||
      !pub.password_hash ||
      pub.revoked_at ||
      (pub.expires_at && new Date(pub.expires_at) <= new Date())
    ) {
      return json({ ok: false });
    }

    // Limite : 10 tentatives par lien et par IP hachée sur 15 minutes.
    const ip =
      (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
      req.headers.get("cf-connecting-ip") ||
      "unknown";
    const ipHash = await legacySha256(`${ip}|${pub.id}`);
    const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();

    const { count } = await supabase
      .from("publication_unlock_attempts")
      .select("id", { count: "exact", head: true })
      .eq("publication_id", pub.id)
      .eq("ip_hash", ipHash)
      .gte("created_at", since);

    if ((count ?? 0) >= 10) {
      return json({ ok: false, error: "too_many_attempts" }); // 200 : lisible par supabase.functions.invoke
    }

    await supabase
      .from("publication_unlock_attempts")
      .insert({ publication_id: pub.id, ip_hash: ipHash });

    const stored = pub.password_hash;
    let ok = false;
    let needsUpgrade = false;

    if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
      // Modern bcrypt hash
      try {
        ok = bcrypt.compareSync(password, stored); // Sync : les variantes async utilisent des Workers, indisponibles dans les Edge Functions
      } catch {
        ok = false;
      }
    } else if (/^[a-f0-9]{64}$/i.test(stored)) {
      // Legacy unsalted SHA-256
      const legacy = await legacySha256(password);
      ok = legacy === stored;
      if (ok) needsUpgrade = true;
    } else {
      // Legacy plaintext (or unknown format) — direct compare for backward compat
      ok = stored === password;
      if (ok) needsUpgrade = true;
    }

    if (!ok) return json({ ok: false });

    // Opportunistic upgrade to bcrypt on successful legacy verification
    if (needsUpgrade) {
      try {
        const newHash = bcrypt.hashSync(password);
        await supabase.from("publication_configs").update({ password_hash: newHash }).eq("id", pub.id);
      } catch (_) {
        // Non-fatal: verification still succeeds
      }
    }

    // Jeton de déverrouillage vérifié par get_public_content (12 h).
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    const unlockToken = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    const { error: unlockErr } = await supabase
      .from("publication_unlocks")
      .insert({ publication_id: pub.id, unlock_token: unlockToken });
    if (unlockErr) return json({ ok: false, error: "unlock_failed" }, 500);

    // Purge opportuniste des tentatives de plus de 30 jours (données personnelles, ARTCI).
    await supabase
      .from("publication_unlock_attempts")
      .delete()
      .lt("created_at", new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString());
    await supabase.from("publication_unlocks").delete().lt("expires_at", new Date().toISOString());

    return json({ ok: true, unlock_token: unlockToken });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
