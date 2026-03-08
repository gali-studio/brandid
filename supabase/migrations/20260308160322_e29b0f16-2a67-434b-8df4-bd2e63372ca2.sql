
CREATE TABLE public.brand_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  primary_color text NOT NULL DEFAULT '#FF6600',
  status text NOT NULL DEFAULT 'draft',
  score integer NOT NULL DEFAULT 0,
  sector text,
  country text,
  chapters_count integer NOT NULL DEFAULT 0,
  assets_count integer NOT NULL DEFAULT 0,
  members_count integer NOT NULL DEFAULT 1,
  unresolved_comments integer NOT NULL DEFAULT 0,
  share_token text UNIQUE DEFAULT encode(gen_random_bytes(8), 'hex'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, slug)
);

ALTER TABLE public.brand_books ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own workspace brand_books"
  ON public.brand_books FOR SELECT TO authenticated
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own workspace brand_books"
  ON public.brand_books FOR INSERT TO authenticated
  WITH CHECK (workspace_id IN (SELECT id FROM public.workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own workspace brand_books"
  ON public.brand_books FOR UPDATE TO authenticated
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own workspace brand_books"
  ON public.brand_books FOR DELETE TO authenticated
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE owner_id = auth.uid()));

-- Public access for shared links
CREATE POLICY "Public can view by share_token"
  ON public.brand_books FOR SELECT TO anon
  USING (share_token IS NOT NULL AND status = 'published');
