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

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWorkspace = async (userId: string) => {
    const { data } = await supabase
      .from("workspaces")
      .select("*")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();
    setWorkspace(data);
  };

  useEffect(() => {
    const init = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      if (currentUser) await fetchWorkspace(currentUser.id);
      setLoading(false);
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        await fetchWorkspace(u.id);
      } else {
        setWorkspace(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, workspace, loading };
};
