
-- Add invitation_token to workspace_members for invite acceptance flow
ALTER TABLE public.workspace_members 
ADD COLUMN IF NOT EXISTS invitation_token text UNIQUE DEFAULT encode(gen_random_bytes(20), 'hex'),
ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';

-- Allow anonymous SELECT on workspace_members by invitation_token (for accept page)
CREATE POLICY "Anyone can view by invitation_token"
  ON public.workspace_members FOR SELECT
  USING (invitation_token IS NOT NULL);

-- Allow authenticated users to update their own pending invitation
CREATE POLICY "Invited users can accept invitation"
  ON public.workspace_members FOR UPDATE
  USING (invited_email IS NOT NULL AND status = 'pending')
  WITH CHECK (user_id = auth.uid());
