import { useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/** Se reconnecter annule une suppression programmée. La base ignore les sessions restées ouvertes. */
const AccountRestore = () => {
  useEffect(() => {
    let checked = "";
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id;
      if (!id || id === checked) return;
      checked = id;
      // Hors du rappel d'authentification, qui ne doit pas attendre une requête.
      setTimeout(async () => {
        const { data: cancelled } = await supabase.rpc("cancel_account_deletion");
        if (cancelled) toast.success("Suppression annulée : votre compte est conservé.", { id: "compte-conserve", duration: 10000 });
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return null;
};

export default AccountRestore;
