import { supabase } from "@/integrations/supabase/client";

export interface BrandComment {
  id: string;
  section_id: string;
  brand_book_id: string;
  user_id: string | null;
  review_link_id?: string | null;
  author_name?: string | null;
  parent_id: string | null;
  body: string;
  resolved_at: string | null;
  created_at: string;
}

export const isClientComment = (c: BrandComment) => !!c.review_link_id;

/** Commentaires à traiter par section. Une réponse ne compte pas : elle suit son commentaire d'origine. */
export function openCountBySection(comments: BrandComment[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const c of comments) {
    if (!c.parent_id && !c.resolved_at) counts[c.section_id] = (counts[c.section_id] ?? 0) + 1;
  }
  return counts;
}

export async function listComments(brandBookId: string): Promise<BrandComment[] | null> {
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("brand_book_id", brandBookId)
    .order("created_at", { ascending: true });
  return error ? null : ((data ?? []) as BrandComment[]);
}

export async function addComment(input: {
  brandBookId: string;
  sectionId: string;
  userId: string;
  body: string;
  parentId?: string;
}): Promise<boolean> {
  const { error } = await supabase.from("comments").insert({
    section_id: input.sectionId,
    brand_book_id: input.brandBookId,
    user_id: input.userId,
    parent_id: input.parentId ?? null,
    body: input.body.trim(),
  } as any);
  return !error;
}

/** Passe par une fonction serveur : les droits directs ne couvrent pas les commentaires du client. */
export async function resolveComment(id: string, resolved: boolean): Promise<boolean> {
  const { data, error } = await (supabase as any).rpc("resolve_comment", { p_id: id, p_resolved: resolved });
  return !error && data?.ok === true;
}
