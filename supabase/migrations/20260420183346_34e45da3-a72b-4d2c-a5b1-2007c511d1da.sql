
CREATE OR REPLACE FUNCTION public.get_brand_book_by_publication_token(p_token text)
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
  JOIN public.publication_configs pc ON pc.brand_book_id = bb.id
  WHERE pc.token = p_token
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_brand_book_by_publication_token(text) TO anon, authenticated;
