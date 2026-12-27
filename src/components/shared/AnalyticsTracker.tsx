import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { identifyUser, initAnalytics, resetUser, trackPage } from "@/lib/analytics";

/** Pages vues et identification du compte connecté (D25). Sans clé, ne fait rien. */
export function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    initAnalytics(location.pathname).then((c) => {
      if (c && !cancelled) trackPage(location.pathname);
    });
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") resetUser();
      else if (session?.user?.id) identifyUser(session.user.id);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return null;
}
