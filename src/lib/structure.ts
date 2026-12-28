import { supabase } from "@/integrations/supabase/client";

/** Écritures sur le plan du brand book (chapitres et sections). La RLS limite au propriétaire. */
type Table = "chapters" | "sections";

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || from >= list.length || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export async function renameItem(table: Table, id: string, title: string) {
  const { error } = await supabase.from(table).update({ title }).eq("id", id);
  return !error;
}

export async function deleteItem(table: Table, id: string) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  return !error;
}

export async function saveOrder(table: Table, ids: string[]) {
  const results = await Promise.all(
    ids.map((id, sort_order) => supabase.from(table).update({ sort_order }).eq("id", id)),
  );
  return results.every((r) => !r.error);
}

export async function addSection(chapterId: string, title: string, sort_order: number) {
  const { data, error } = await supabase
    .from("sections")
    .insert({ chapter_id: chapterId, title, sort_order, content_type: "default" } as any)
    .select()
    .single();
  return error ? null : (data as any);
}

/** Un chapitre naît avec ses sections, sinon il n'y aurait rien à remplir. */
export async function addChapter(brandBookId: string, title: string, sort_order: number, titles: string[] = ["Introduction"]) {
  const { data, error } = await supabase
    .from("chapters")
    .insert({ brand_book_id: brandBookId, title, sort_order } as any)
    .select()
    .single();
  if (error || !data) return null;
  const { data: sections } = await supabase
    .from("sections")
    .insert(titles.map((t, i) => ({ chapter_id: (data as any).id, title: t, sort_order: i, content_type: "default" })) as any)
    .select()
    .order("sort_order");
  return { chapter: data as any, sections: (sections ?? []) as any[] };
}

export async function saveChapterCount(brandBookId: string, chapters_count: number) {
  await supabase.from("brand_books").update({ chapters_count } as any).eq("id", brandBookId);
}

/** Section lue : la dernière dont le haut a passé le tiers de la zone visible, ou la dernière en bas de page. */
export function sectionInView(tops: { id: string; top: number }[], view: { top: number; height: number }, atEnd: boolean): string | null {
  if (tops.length === 0) return null;
  if (atEnd) return tops[tops.length - 1].id;
  const line = view.top + view.height * 0.35;
  return (tops.filter((s) => s.top <= line).pop() ?? tops[0]).id;
}
