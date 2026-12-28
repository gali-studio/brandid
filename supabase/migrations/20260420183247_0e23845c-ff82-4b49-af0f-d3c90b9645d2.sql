
-- 1) Restrict public SELECT on brand_books: drop policy exposing share_token/share_password
DROP POLICY IF EXISTS "Public can view by share_token" ON public.brand_books;

-- Provide a SECURITY DEFINER function that returns only safe public columns
CREATE OR REPLACE FUNCTION public.get_public_brand_book(p_share_token text)
RETURNS TABLE (
  id uuid,
  workspace_id uuid,
  name text,
  slug text,
  custom_slug text,
  description text,
  primary_color text,
  sector text,
  country text,
  tags text[],
  status text,
  score integer,
  chapters_count integer,
  assets_count integer,
  members_count integer,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT bb.id, bb.workspace_id, bb.name, bb.slug, bb.custom_slug, bb.description,
         bb.primary_color, bb.sector, bb.country, bb.tags, bb.status, bb.score,
         bb.chapters_count, bb.assets_count, bb.members_count,
         bb.created_at, bb.updated_at
  FROM public.brand_books bb
  WHERE bb.share_token = p_share_token
    AND bb.status = 'published'
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_brand_book(text) TO anon, authenticated;

-- 2) Remove duplicate overly-permissive INSERT policy on storage.objects for assets bucket
DROP POLICY IF EXISTS "Authenticated users can upload to assets" ON storage.objects;

-- 3) Add RLS on realtime.messages so users can only subscribe to channels for brand books they own
-- RLS est deja active par Supabase sur realtime.messages, et la table ne peut pas etre modifiee.

DROP POLICY IF EXISTS "Authenticated can read own brand_book channels" ON realtime.messages;
CREATE POLICY "Authenticated can read own brand_book channels"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.brand_books bb
    JOIN public.workspaces w ON w.id = bb.workspace_id
    WHERE w.owner_id = auth.uid()
      AND realtime.topic() = 'comments:' || bb.id::text
  )
);
