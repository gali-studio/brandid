-- Create changelog table for brand books
CREATE TABLE public.brand_book_changelog (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  brand_book_id UUID NOT NULL,
  user_id UUID,
  user_name TEXT,
  action TEXT NOT NULL, -- 'create' | 'update' | 'delete' | 'publish' | 'unpublish' | 'status_changed'
  entity_type TEXT NOT NULL DEFAULT 'brand_book', -- 'brand_book' | 'chapter' | 'section' | 'asset' | 'block'
  entity_id UUID,
  entity_label TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_bb_changelog_brand_book_id ON public.brand_book_changelog(brand_book_id, created_at DESC);

ALTER TABLE public.brand_book_changelog ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view changelog of own brand_books"
ON public.brand_book_changelog
FOR SELECT
TO authenticated
USING (
  brand_book_id IN (
    SELECT bb.id FROM brand_books bb
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  )
);

CREATE POLICY "Users can insert changelog for own brand_books"
ON public.brand_book_changelog
FOR INSERT
TO authenticated
WITH CHECK (
  brand_book_id IN (
    SELECT bb.id FROM brand_books bb
    JOIN workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
  )
);