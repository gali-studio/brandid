
CREATE TABLE public.access_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_book_id uuid NOT NULL REFERENCES public.brand_books(id) ON DELETE CASCADE,
  visitor_name text,
  visitor_role text,
  country text,
  device text DEFAULT 'desktop',
  referrer text,
  sections_viewed integer NOT NULL DEFAULT 0,
  duration_seconds integer NOT NULL DEFAULT 0,
  visits_count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.session_section_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.access_sessions(id) ON DELETE CASCADE,
  section_id uuid NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  section_title text NOT NULL,
  view_count integer NOT NULL DEFAULT 1,
  duration_seconds integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.access_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_section_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view access_sessions of own brand_books"
  ON public.access_sessions FOR SELECT TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert access_sessions"
  ON public.access_sessions FOR INSERT TO authenticated
  WITH CHECK (brand_book_id IN (
    SELECT bb.id FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can view session_section_views via session"
  ON public.session_section_views FOR SELECT TO authenticated
  USING (session_id IN (
    SELECT s.id FROM public.access_sessions s
    WHERE s.brand_book_id IN (
      SELECT bb.id FROM public.brand_books bb
      JOIN public.workspaces w ON w.id = bb.workspace_id
      WHERE w.owner_id = auth.uid()
    )
  ));

CREATE POLICY "Users can insert session_section_views"
  ON public.session_section_views FOR INSERT TO authenticated
  WITH CHECK (session_id IN (
    SELECT s.id FROM public.access_sessions s
    WHERE s.brand_book_id IN (
      SELECT bb.id FROM public.brand_books bb
      JOIN public.workspaces w ON w.id = bb.workspace_id
      WHERE w.owner_id = auth.uid()
    )
  ));
