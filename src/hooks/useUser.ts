import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ACCOUNT_CHANGED } from "@/lib/settings";
import type { Session, User } from "@supabase/supabase-js";

interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  contact_email?: string | null;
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
  const handledSessionKeyRef = useRef<string | null>(null);

  const fetchWorkspaceAndSub = useCallback(async (userId: string, retryCount = 0): Promise<void> => {
    let { data: ws } = await supabase
      .from("workspaces")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!ws) {
      const { data: member } = await supabase
        .from("workspace_members")
        .select("workspace_id, workspaces(*)")
        .eq("user_id", userId)
        .limit(1)
        .maybeSingle();
      ws = (member as any)?.workspaces ?? null;
    }

    if (!ws && retryCount < 2) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return fetchWorkspaceAndSub(userId, retryCount + 1);
    }

    if (!ws) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", userId)
        .maybeSingle();

      const wsName = profile?.full_name
        ? `Agence de ${profile.full_name.split(" ")[0]}`
        : "Mon Workspace";

      const { data: newWs, error: wsErr } = await supabase
        .from("workspaces")
        .insert({ owner_id: userId, name: wsName })
        .select()
        .single();

      if (wsErr) {
        console.error("[useUser] fallback workspace creation failed:", wsErr.message);
      }
      ws = newWs;
    }

    setWorkspace(ws);

    if (!ws) {
      setSubscription(null);
      return;
    }

    const { data: sub } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("workspace_id", ws.id)
      .maybeSingle();

    // La ligne d'abonnement est créée par le serveur (trigger on_workspace_created_subscription) ;
    // le navigateur ne peut plus l'écrire (lot 1.3).

    setSubscription(sub as any);
  }, []);

  useEffect(() => {
    let isActive = true;

    const applySession = (session: Session | null) => {
      const sessionKey = session?.access_token ?? "signed_out";
      if (handledSessionKeyRef.current === sessionKey) return;
      handledSessionKeyRef.current = sessionKey;

      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (!currentUser) {
        setWorkspace(null);
        setSubscription(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      void fetchWorkspaceAndSub(currentUser.id)
        .catch((error) => {
          console.error("[useUser] session bootstrap failed:", error);
        })
        .finally(() => {
          if (isActive) setLoading(false);
        });
    };

    const {
      data: { subscription: authSub },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (isActive) applySession(session);
    });

    // Nom ou agence modifiés : chaque écran relit le compte.
    const refresh = () => {
      void supabase.auth.getUser().then(({ data }) => {
        if (!isActive || !data.user) return;
        setUser(data.user);
        void fetchWorkspaceAndSub(data.user.id);
      });
    };
    window.addEventListener(ACCOUNT_CHANGED, refresh);

    return () => {
      isActive = false;
      window.removeEventListener(ACCOUNT_CHANGED, refresh);
      authSub.unsubscribe();
    };
  }, [fetchWorkspaceAndSub]);

  return { user, workspace, subscription, loading };
};