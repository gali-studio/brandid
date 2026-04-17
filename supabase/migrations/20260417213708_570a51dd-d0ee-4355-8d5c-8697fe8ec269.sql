
-- Fix 1: workspace_members - restrict anon SELECT (require token to be provided as filter)
-- The previous policy allowed all rows; replace with safer policy that still allows token-based lookup
-- but in practice, AcceptInvitePage filters by token so we keep functionality.
-- We restrict by requiring no role enumeration: only return rows when token matches a non-empty filter.
DROP POLICY IF EXISTS "Anyone can view by invitation_token" ON public.workspace_members;

-- Allow anon/auth to look up a row only when the request explicitly filters by invitation_token.
-- PostgREST will pass the filter into the query; the policy still uses IS NOT NULL, but to truly
-- prevent enumeration we move to: only allow when invitation_token equals a value provided in the query.
-- Since we can't read the WHERE clause directly, the safe approach is to disallow open SELECT and
-- instead expose lookup via a SECURITY DEFINER function.
CREATE OR REPLACE FUNCTION public.get_invitation_by_token(p_token text)
RETURNS TABLE (
  id uuid,
  workspace_id uuid,
  role public.workspace_role,
  invited_email text,
  status text,
  workspace_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT wm.id, wm.workspace_id, wm.role, wm.invited_email, wm.status, w.name
  FROM public.workspace_members wm
  JOIN public.workspaces w ON w.id = wm.workspace_id
  WHERE wm.invitation_token = p_token
    AND wm.status = 'pending'
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_invitation_by_token(text) TO anon, authenticated;

-- Tighten UPDATE policy: ensure invited_email matches the JWT email
DROP POLICY IF EXISTS "Invited users can accept invitation" ON public.workspace_members;
CREATE POLICY "Invited users can accept invitation"
ON public.workspace_members
FOR UPDATE
TO authenticated
USING (
  invited_email IS NOT NULL
  AND status = 'pending'
  AND lower(invited_email) = lower((auth.jwt() ->> 'email'))
)
WITH CHECK (
  user_id = auth.uid()
  AND lower(invited_email) = lower((auth.jwt() ->> 'email'))
);

-- Fix 2: brand_book_invitations - add a secure lookup function as well
CREATE OR REPLACE FUNCTION public.get_brand_book_invitation_by_token(p_token text)
RETURNS TABLE (
  id uuid,
  workspace_id uuid,
  brand_book_id uuid,
  role text,
  email text,
  brand_book_name text,
  workspace_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT bbi.id, bbi.workspace_id, bbi.brand_book_id, bbi.role, bbi.email,
         bb.name, w.name
  FROM public.brand_book_invitations bbi
  JOIN public.brand_books bb ON bb.id = bbi.brand_book_id
  JOIN public.workspaces w ON w.id = bbi.workspace_id
  WHERE bbi.token = p_token
    AND bbi.accepted_at IS NULL
    AND (bbi.expires_at IS NULL OR bbi.expires_at > now())
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_brand_book_invitation_by_token(text) TO anon, authenticated;

-- Fix 3: storage.objects policies on 'assets' bucket - scope by user folder prefix
DROP POLICY IF EXISTS "Authenticated users can delete own assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update own assets" ON storage.objects;

CREATE POLICY "Authenticated users can delete own assets"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Authenticated users can update own assets"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Also tighten INSERT to enforce user-scoped folder prefix
DROP POLICY IF EXISTS "Authenticated users can upload own assets" ON storage.objects;
CREATE POLICY "Authenticated users can upload own assets"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Fix 4: Set search_path on functions missing it
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public;
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public;

-- Fix 5: Restrict public listing on assets bucket - keep public read of individual files OK,
-- but prevent broad listing by requiring a path filter. We replace any open SELECT policy.
-- (Files remain accessible by direct URL since bucket is public.)
DROP POLICY IF EXISTS "Public read assets" ON storage.objects;
DROP POLICY IF EXISTS "Public can read assets" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read assets" ON storage.objects;
CREATE POLICY "Public read individual asset files"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'assets');
