import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // ── Auth check: require a valid JWT ──────────────────────────────
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const callerId = claimsData.claims.sub as string;

    const body = await req.json();
    const {
      invitation_token,
      invited_email,
      workspace_name,
      inviter_name,
      role,
      type, // "workspace" (default) | "brand_book"
    } = body;

    if (!invitation_token || !invited_email) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (typeof invited_email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invited_email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email address" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const inviteType = type === "brand_book" ? "brand_book" : "workspace";

    // ── Authorization: caller must own the workspace tied to this invitation token
    let workspaceId: string | null = null;
    if (inviteType === "workspace") {
      const { data: wm } = await supabase
        .from("workspace_members")
        .select("workspace_id, invited_email")
        .eq("invitation_token", invitation_token)
        .maybeSingle();
      if (!wm) {
        return new Response(JSON.stringify({ error: "Invitation not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      workspaceId = (wm as any).workspace_id;
    } else {
      const { data: bbi } = await supabase
        .from("brand_book_invitations")
        .select("workspace_id, email")
        .eq("token", invitation_token)
        .maybeSingle();
      if (!bbi) {
        return new Response(JSON.stringify({ error: "Invitation not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      workspaceId = (bbi as any).workspace_id;
    }

    const { data: ws } = await supabase
      .from("workspaces")
      .select("owner_id")
      .eq("id", workspaceId!)
      .maybeSingle();

    if (!ws || (ws as any).owner_id !== callerId) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // URL fixe : ne jamais construire le lien d'invitation à partir d'un en-tête de la requête.
    const appUrl = (Deno.env.get("APP_URL") || "https://brandid.online").replace(/\/+$/, "");
    const inviteLink = `${appUrl}/accept-invite/${invitation_token}`;

    const contextLabel =
      inviteType === "brand_book"
        ? `le brand book "${workspace_name}"`
        : `le workspace "${workspace_name}"`;

    // Check if user already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(
      (u: any) => u.email === invited_email
    );

    if (existingUser) {
      await supabase.from("notifications").insert({
        user_id: existingUser.id,
        type: "invite",
        title: `${inviter_name || "Quelqu'un"} vous a invité à rejoindre ${contextLabel} en tant que ${role}.`,
        link_page: "accept-invite",
        link_param: invitation_token,
      });
    }

    const { error: inviteError } = await supabase.auth.admin.inviteUserByEmail(invited_email, {
      data: {
        invitation_token,
        workspace_name,
        inviter_name,
        role,
        invitation_type: inviteType,
      },
      redirectTo: inviteLink,
    });

    return new Response(
      JSON.stringify({
        success: true,
        invite_link: inviteLink,
        email_sent: !inviteError,
        user_exists: !!existingUser,
        type: inviteType,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
