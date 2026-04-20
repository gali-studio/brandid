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

    const { data } = await supabase
      .from("publication_configs")
      .select("id, password_hash")
      .eq("token", token)
      .maybeSingle();

    const stored = (data as any)?.password_hash as string | null | undefined;
    if (!data || !stored) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let ok = false;
    let needsUpgrade = false;

    if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
      // Modern bcrypt hash
      try {
        ok = await bcrypt.compare(password, stored);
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

    // Opportunistic upgrade to bcrypt on successful legacy verification
    if (ok && needsUpgrade) {
      try {
        const newHash = await bcrypt.hash(password);
        await supabase
          .from("publication_configs")
          .update({ password_hash: newHash })
          .eq("id", (data as any).id);
      } catch (_) {
        // Non-fatal: verification still succeeds
      }
    }

    return new Response(JSON.stringify({ ok }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
