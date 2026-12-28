import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { listComments, type BrandComment } from "@/lib/comments";

/** Commentaires d'un brand book, tenus à jour tant que l'éditeur est ouvert. */
export function useBrandComments(brandBookId: string | undefined) {
  const [comments, setComments] = useState<BrandComment[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  const reload = useCallback(async () => {
    if (!brandBookId) return;
    const rows = await listComments(brandBookId);
    if (rows) setComments(rows);
    setState(rows ? "ready" : "error");
  }, [brandBookId]);

  useEffect(() => {
    if (!brandBookId) return;
    reload();
    const channel = supabase
      .channel(`comments-${brandBookId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "comments", filter: `brand_book_id=eq.${brandBookId}` },
        () => reload(),
      )
      .subscribe();
    // Le client répond souvent pendant que l'onglet est en arrière-plan.
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener("focus", reload);
      supabase.removeChannel(channel);
    };
  }, [brandBookId, reload]);

  return { comments, state, reload };
}
