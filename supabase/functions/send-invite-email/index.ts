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
    const { invitation_token, invited_email, workspace_name, inviter_name, role } = await req.json();

    if (!invitation_token || !invited_email) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const appUrl = req.headers.get("origin") || "https://brandid.lovable.app";
    const inviteLink = `${appUrl}/accept-invite/${invitation_token}`;

    // Check if user already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(
      (u: any) => u.email === invited_email
    );

    if (existingUser) {
      // Create a notification for existing user
      await supabase.from("notifications").insert({
        user_id: existingUser.id,
        type: "invite",
        title: `${inviter_name || "Quelqu'un"} vous a invité à rejoindre le workspace "${workspace_name}" en tant que ${role}.`,
        link_page: "accept-invite",
        link_param: invitation_token,
      });
    }

    // Send invite email via Supabase Auth (magic link style)
    // This sends an email to the user with a link to sign up/sign in
    const { error: inviteError } = await supabase.auth.admin.inviteUserByEmail(invited_email, {
      data: {
        invitation_token,
        workspace_name,
        inviter_name,
        role,
      },
      redirectTo: inviteLink,
    });

    // If user already exists, inviteUserByEmail may fail — that's ok
    // The notification was already created above

    return new Response(
      JSON.stringify({
        success: true,
        invite_link: inviteLink,
        email_sent: !inviteError,
        user_exists: !!existingUser,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
