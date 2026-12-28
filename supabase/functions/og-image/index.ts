// Dynamic OG image generator for /p/:token public pages
// Returns an SVG (1200x630) rendered with the brand's primary color
// Usage: /functions/v1/og-image?token=XXXX
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildSvg(name: string, color: string, sector: string | null) {
  const initial = (name.trim().charAt(0) || "B").toUpperCase();
  const safeName = escapeXml(name.length > 38 ? name.slice(0, 36) + "…" : name);
  const safeSector = sector ? escapeXml(sector.toUpperCase()) : "BRAND BOOK";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${color}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0.22"/>
    </linearGradient>
    <linearGradient id="card" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${color}"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0.78"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#FAFAF7"/>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="80" y="80" width="1040" height="470" rx="32" fill="#FFFFFF" filter="drop-shadow(0 12px 40px rgba(28,27,27,0.06))"/>
  <rect x="80" y="80" width="1040" height="6" rx="3" fill="${color}"/>
  <rect x="140" y="170" width="160" height="160" rx="32" fill="url(#card)"/>
  <text x="220" y="290" font-family="system-ui, -apple-system, sans-serif" font-size="100" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle">${initial}</text>
  <text x="340" y="220" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="${color}" letter-spacing="2">${safeSector}</text>
  <text x="340" y="290" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="800" fill="#1C1B1B" letter-spacing="-1.5">${safeName}</text>
  <text x="340" y="335" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="500" fill="#5C5B5B">Brand book partagé via BrandID</text>
  <line x1="140" y1="420" x2="1060" y2="420" stroke="#E8E6E0" stroke-width="1"/>
  <text x="140" y="490" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800" fill="#1C1B1B">brand<tspan fill="${color}">id</tspan></text>
  <text x="1060" y="490" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="500" fill="#5C5B5B" text-anchor="end">brandid.online</text>
</svg>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  let name = "Brand Book";
  let color = "#a33e00";
  let sector: string | null = null;

  if (token) {
    try {
      const supa = createClient(SUPABASE_URL, SERVICE_ROLE);
      // Lookup publication_config -> brand_book
      const { data: pub } = await supa
        .from("publication_configs")
        .select("brand_book_id")
        .eq("token", token)
        .maybeSingle();

      let brandBookId: string | null = pub?.brand_book_id ?? null;

      // Fallback: token might be a share_token directly
      if (!brandBookId) {
        const { data: bb } = await supa
          .from("brand_books")
          .select("id")
          .eq("share_token", token)
          .maybeSingle();
        brandBookId = bb?.id ?? null;
      }

      if (brandBookId) {
        const { data: bb } = await supa
          .from("brand_books")
          .select("name, primary_color, sector")
          .eq("id", brandBookId)
          .maybeSingle();
        if (bb) {
          name = bb.name || name;
          color = bb.primary_color || color;
          sector = bb.sector;
        }
      }
    } catch (e) {
      console.error("og-image lookup error", e);
    }
  }

  const svg = buildSvg(name, color, sector);
  return new Response(svg, {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
});
