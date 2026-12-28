import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

/** Émis quand des notifications viennent d'être lues : le compteur se met à jour sans changer de page. */
export const NOTIFICATIONS_READ = "brandid:notifications-lues";

export function useUnread(userId: string | undefined) {
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!userId) return;
    let live = true;
    const read = () => supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("read", false)
      .then(({ count }) => { if (live) setUnread(count ?? 0); });
    void read();
    window.addEventListener(NOTIFICATIONS_READ, read);
    return () => { live = false; window.removeEventListener(NOTIFICATIONS_READ, read); };
  }, [userId, pathname]);
  return unread;
}
