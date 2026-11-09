import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/** Lot 1.3 : la publication exige une licence bêta ou active non échue (vérifiée aussi par le serveur). */
export const BETA_ACCESS_MAILTO =
  "mailto:contact@brandid.online?subject=Acc%C3%A8s%20b%C3%AAta%20BrandId";

export async function hasPublishLicence(brandBookId: string): Promise<boolean> {
  const { data, error } = await (supabase as any).rpc("has_publish_licence", {
    p_brand_book_id: brandBookId,
  });
  return !error && data === true;
}

export function isLicenceError(error: { message?: string } | null | undefined): boolean {
  return !!error?.message?.includes("LICENCE_REQUIRED");
}

export function toastLicenceRequired() {
  toast.error("Licence requise pour publier ce brand book.", {
    description: "Pendant la bêta, l'accès est attribué sur demande.",
    action: {
      label: "Demander l'accès bêta",
      onClick: () => {
        window.location.href = BETA_ACCESS_MAILTO;
      },
    },
  });
}

/** À appeler avant toute publication : renvoie false et informe l'utilisateur si la licence manque. */
export async function ensurePublishLicence(brandBookId: string): Promise<boolean> {
  if (await hasPublishLicence(brandBookId)) return true;
  toastLicenceRequired();
  return false;
}
