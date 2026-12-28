import { supabase } from "@/integrations/supabase/client";

/** Lien public en service. `brand_books.share_token` garde l'ancien lien après une désactivation : ne pas s'y fier. */
export async function fetchPublicLink(brandBookId: string): Promise<string | null> {
  const { data } = await supabase
    .from("publication_configs")
    .select("token, expires_at")
    .eq("brand_book_id", brandBookId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false })
    .limit(1);
  const link = data?.[0];
  if (!link?.token || (link.expires_at && new Date(link.expires_at).getTime() <= Date.now())) return null;
  return `${window.location.origin}/p/${link.token}`;
}
