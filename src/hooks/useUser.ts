import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

interface Subscription {
  id: string;
  plan: "starter" | "pro" | "studio" | "bespoke";
  status: "active" | "trial" | "expired" | "cancelled";
  max_projects: number;
  max_collaborators: number;
  features: Record<string, boolean>;
  trial_ends_at: string | null;
  current_period_end: string | null;
}

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWorkspaceAndSub = async (userId: string) => {
    // 1. Fetch workspace as owner
    let { data: ws } = await supabase
      .from("workspaces")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    // 2. If not owner, check as member
    if (!ws) {
      const { data: member } = await supabase
        .from("workspace_members")
        .select("workspace_id, workspaces(*)")
        .eq("user_id", userId)
        .limit(1)
        .maybeSingle();
      ws = (member as any)?.workspaces ?? null;
    }

    // 3. Auto-create workspace as last resort
    if (!ws) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", userId)
        .maybeSingle();

      const wsName = profile?.full_name
        ? `Agence de ${profile.full_name.split(" ")[0]}`
        : "Mon Workspace";
      const { data: newWs } = await supabase
        .from("workspaces")
        .insert({ owner_id: userId, name: wsName })
        .select()
        .single();
      ws = newWs;
    }

    setWorkspace(ws);

    // Fetch subscription
    if (ws) {
      const { data: sub } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("workspace_id", ws.id)
        .maybeSingle();
      setSubscription(sub as any);
    }
  };

  useEffect(() => {
    const init = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      if (currentUser) await fetchWorkspaceAndSub(currentUser.id);
      setLoading(false);
    };

    init();

    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        await fetchWorkspaceAndSub(u.id);
      } else {
        setWorkspace(null);
        setSubscription(null);
      }
    });

    return () => authSub.unsubscribe();
  }, []);

  return { user, workspace, subscription, loading };
};
