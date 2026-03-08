
CREATE TABLE public.assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_book_id uuid NOT NULL REFERENCES public.brand_books(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL DEFAULT 'logo',
  format text NOT NULL DEFAULT 'png',
  size_bytes bigint NOT NULL DEFAULT 0,
  file_url text,
  cdn_url text,
  hits integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view assets of own brand_books"
  ON public.assets FOR SELECT TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert assets for own brand_books"
  ON public.assets FOR INSERT TO authenticated
  WITH CHECK (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update assets of own brand_books"
  ON public.assets FOR UPDATE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete assets of own brand_books"
  ON public.assets FOR DELETE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));
