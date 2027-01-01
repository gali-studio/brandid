import { supabase } from "@/integrations/supabase/client";

/** Connexion Google par Supabase Auth ; le retour se fait sur l'accueil du site. */
export const signInWithGoogle = () =>
  supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
