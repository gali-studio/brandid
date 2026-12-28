import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** null pendant la vérification. Le serveur revérifie à chaque action : ceci ne sert qu'à l'affichage. */
export function useIsAdmin(userId: string | undefined): boolean | null {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  useEffect(() => {
    if (!userId) return;
    let live = true;
    (supabase as any).rpc("is_platform_admin").then(({ data }: { data: boolean | null }) => {
      if (live) setIsAdmin(data === true);
    });
    return () => {
      live = false;
    };
  }, [userId]);
  return isAdmin;
}
