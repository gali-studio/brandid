import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { fetchLicences, type Licence } from "@/lib/licence";

export interface NavBrand {
  id: string;
  slug: string;
  name: string;
  primary_color: string;
  status: string;
}

/** Marques de l'espace de travail, pour le menu et ses compteurs. Relu à chaque changement de page. */
export function useBrandNav(workspaceId: string | undefined) {
  const { pathname } = useLocation();
  const [brands, setBrands] = useState<NavBrand[]>([]);
  const [reviewing, setReviewing] = useState<Set<string>>(new Set());
  const [licences, setLicences] = useState<Record<string, Licence>>({});

  useEffect(() => {
    if (!workspaceId) return;
    let live = true;
    (async () => {
      const { data } = await supabase
        .from("brand_books")
        .select("id, slug, name, primary_color, status")
        .eq("workspace_id", workspaceId)
        .order("updated_at", { ascending: false });
      if (!live || !data) return;
      setBrands(data);
      const ids = data.map((b) => b.id);
      if (ids.length === 0) return;
      const [open, owned] = await Promise.all([fetchReviewing(ids), fetchLicences(ids)]);
      if (!live) return;
      setReviewing(open);
      setLicences(owned);
    })();
    return () => { live = false; };
  }, [workspaceId, pathname]);

  return { brands, reviewing, licences };
}

/** Marques qui ont un lien de revue actif, non terminé. */
export async function fetchReviewing(ids: string[]): Promise<Set<string>> {
  const { data } = await (supabase as any)
    .from("review_links")
    .select("brand_book_id")
    .in("brand_book_id", ids)
    .is("revoked_at", null)
    .is("completed_at", null)
    .gt("expires_at", new Date().toISOString());
  return new Set(((data ?? []) as { brand_book_id: string }[]).map((r) => r.brand_book_id));
}
