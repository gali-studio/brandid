
CREATE TABLE public.chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_book_id uuid NOT NULL REFERENCES public.brand_books(id) ON DELETE CASCADE,
  title text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view chapters of own brand_books"
  ON public.chapters FOR SELECT TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert chapters for own brand_books"
  ON public.chapters FOR INSERT TO authenticated
  WITH CHECK (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update chapters of own brand_books"
  ON public.chapters FOR UPDATE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete chapters of own brand_books"
  ON public.chapters FOR DELETE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));
