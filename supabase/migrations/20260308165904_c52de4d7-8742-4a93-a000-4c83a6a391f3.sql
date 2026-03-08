
-- Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  link_page TEXT,
  link_param TEXT,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifs_user ON public.notifications(user_id, read, created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can insert own notifications" ON public.notifications
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Brand score history table
CREATE TABLE IF NOT EXISTS public.brand_score_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_book_id UUID NOT NULL REFERENCES public.brand_books(id) ON DELETE CASCADE,
  score SMALLINT NOT NULL DEFAULT 0,
  sections_score SMALLINT,
  assets_score SMALLINT,
  snapshot_at DATE NOT NULL DEFAULT CURRENT_DATE,
  UNIQUE(brand_book_id, snapshot_at)
);

ALTER TABLE public.brand_score_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own brand_score_history" ON public.brand_score_history
  FOR SELECT TO authenticated
  USING (brand_book_id IN (
    SELECT bb.id FROM brand_books bb
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert own brand_score_history" ON public.brand_score_history
  FOR INSERT TO authenticated
  WITH CHECK (brand_book_id IN (
    SELECT bb.id FROM brand_books bb
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  ));

-- Brand score calculation function
CREATE OR REPLACE FUNCTION public.calc_brand_score(p_brand_book_id UUID)
RETURNS SMALLINT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sect NUMERIC;
  v_asset SMALLINT;
  v_total SMALLINT;
BEGIN
  SELECT
    ROUND(
      COALESCE(AVG(CASE s.validation_status
        WHEN 'approved' THEN 1.0
        WHEN 'review' THEN 0.5
        WHEN 'rejected' THEN 0.2
        ELSE 0.1 END), 0) * 70
    ) INTO v_sect
  FROM sections s
  JOIN chapters ch ON ch.id = s.chapter_id
  WHERE ch.brand_book_id = p_brand_book_id;

  SELECT LEAST(30, COUNT(*)::SMALLINT * 4) INTO v_asset
  FROM assets
  WHERE brand_book_id = p_brand_book_id;

  v_total := LEAST(100, COALESCE(v_sect, 0)::SMALLINT + COALESCE(v_asset, 0));
  RETURN v_total;
END;
$$;

-- Brand book invitations table
CREATE TABLE IF NOT EXISTS public.brand_book_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_book_id UUID NOT NULL REFERENCES public.brand_books(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(20), 'hex'),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days',
  accepted_at TIMESTAMPTZ,
  invited_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.brand_book_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own workspace invitations" ON public.brand_book_invitations
  FOR ALL TO authenticated
  USING (workspace_id IN (
    SELECT id FROM workspaces WHERE owner_id = auth.uid()
  ));
