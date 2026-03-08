
CREATE TABLE public.sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  title text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  content_type text NOT NULL DEFAULT 'default',
  content_json jsonb NOT NULL DEFAULT '{}',
  validation_status text NOT NULL DEFAULT 'pending',
  comments_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view sections of own brand_books"
  ON public.sections FOR SELECT TO authenticated
  USING (chapter_id IN (
    SELECT ch.id FROM public.chapters ch
    JOIN public.brand_books bb ON bb.id = ch.brand_book_id
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert sections for own brand_books"
  ON public.sections FOR INSERT TO authenticated
  WITH CHECK (chapter_id IN (
    SELECT ch.id FROM public.chapters ch
    JOIN public.brand_books bb ON bb.id = ch.brand_book_id
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update sections of own brand_books"
  ON public.sections FOR UPDATE TO authenticated
  USING (chapter_id IN (
    SELECT ch.id FROM public.chapters ch
    JOIN public.brand_books bb ON bb.id = ch.brand_book_id
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete sections of own brand_books"
  ON public.sections FOR DELETE TO authenticated
  USING (chapter_id IN (
    SELECT ch.id FROM public.chapters ch
    JOIN public.brand_books bb ON bb.id = ch.brand_book_id
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

-- Public access for shared brand books
CREATE POLICY "Public can view sections of published brand_books"
  ON public.sections FOR SELECT TO anon
  USING (chapter_id IN (
    SELECT ch.id FROM public.chapters ch
    JOIN public.brand_books bb ON bb.id = ch.brand_book_id
    WHERE bb.status = 'published' AND bb.share_token IS NOT NULL
  ));
