
CREATE TABLE public.publication_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_book_id uuid NOT NULL REFERENCES public.brand_books(id) ON DELETE CASCADE,
  scope text NOT NULL DEFAULT 'full',
  selected_ids text[] NOT NULL DEFAULT '{}',
  link_name text,
  token text NOT NULL DEFAULT encode(gen_random_bytes(12), 'hex'),
  password_hash text,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.publication_configs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view publication_configs of own brand_books"
  ON public.publication_configs FOR SELECT TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert publication_configs for own brand_books"
  ON public.publication_configs FOR INSERT TO authenticated
  WITH CHECK (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update publication_configs of own brand_books"
  ON public.publication_configs FOR UPDATE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete publication_configs of own brand_books"
  ON public.publication_configs FOR DELETE TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));
