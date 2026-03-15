
CREATE TABLE public.section_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  block_type text NOT NULL DEFAULT 'text',
  position integer NOT NULL DEFAULT 0,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.section_blocks ENABLE ROW LEVEL SECURITY;

-- RLS: Users can CRUD section_blocks for sections they own (via chapters → brand_books → workspaces)
CREATE POLICY "Users can view own section_blocks" ON public.section_blocks
  FOR SELECT TO authenticated
  USING (section_id IN (
    SELECT s.id FROM sections s
    JOIN chapters ch ON ch.id = s.chapter_id
    JOIN brand_books bb ON bb.id = ch.brand_book_id
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert own section_blocks" ON public.section_blocks
  FOR INSERT TO authenticated
  WITH CHECK (section_id IN (
    SELECT s.id FROM sections s
    JOIN chapters ch ON ch.id = s.chapter_id
    JOIN brand_books bb ON bb.id = ch.brand_book_id
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update own section_blocks" ON public.section_blocks
  FOR UPDATE TO authenticated
  USING (section_id IN (
    SELECT s.id FROM sections s
    JOIN chapters ch ON ch.id = s.chapter_id
    JOIN brand_books bb ON bb.id = ch.brand_book_id
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete own section_blocks" ON public.section_blocks
  FOR DELETE TO authenticated
  USING (section_id IN (
    SELECT s.id FROM sections s
    JOIN chapters ch ON ch.id = s.chapter_id
    JOIN brand_books bb ON bb.id = ch.brand_book_id
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

-- Public can view section_blocks of published brand_books
CREATE POLICY "Public can view section_blocks of published brand_books" ON public.section_blocks
  FOR SELECT TO anon, authenticated
  USING (section_id IN (
    SELECT s.id FROM sections s
    JOIN chapters ch ON ch.id = s.chapter_id
    JOIN brand_books bb ON bb.id = ch.brand_book_id
    WHERE bb.status = 'published' AND bb.share_token IS NOT NULL
  ));
