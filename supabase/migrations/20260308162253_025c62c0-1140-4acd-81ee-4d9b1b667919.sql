
CREATE TABLE public.live_cdn_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_book_id uuid NOT NULL REFERENCES public.brand_books(id) ON DELETE CASCADE,
  asset_id uuid REFERENCES public.assets(id) ON DELETE SET NULL,
  slug text NOT NULL,
  format text NOT NULL DEFAULT 'svg',
  hits integer NOT NULL DEFAULT 0,
  referers jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(brand_book_id, slug)
);

ALTER TABLE public.live_cdn_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view cdn_links of own brand_books"
  ON public.live_cdn_links FOR SELECT TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert cdn_links for own brand_books"
  ON public.live_cdn_links FOR INSERT TO authenticated
  WITH CHECK (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update cdn_links of own brand_books"
  ON public.live_cdn_links FOR UPDATE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete cdn_links of own brand_books"
  ON public.live_cdn_links FOR DELETE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));
