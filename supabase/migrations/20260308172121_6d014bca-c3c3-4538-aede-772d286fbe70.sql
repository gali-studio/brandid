
-- Create plan enum
CREATE TYPE public.subscription_plan AS ENUM ('starter', 'pro', 'studio', 'bespoke');
CREATE TYPE public.subscription_status AS ENUM ('active', 'trial', 'expired', 'cancelled');

-- Subscriptions table
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  plan subscription_plan NOT NULL DEFAULT 'starter',
  status subscription_status NOT NULL DEFAULT 'active',
  trial_ends_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ DEFAULT now(),
  current_period_end TIMESTAMPTZ,
  max_projects INTEGER NOT NULL DEFAULT 5,
  max_collaborators INTEGER NOT NULL DEFAULT 3,
  features JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(workspace_id)
);

-- RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription"
  ON public.subscriptions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own subscription"
  ON public.subscriptions FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own subscription"
  ON public.subscriptions FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Auto-create starter subscription on workspace creation
CREATE OR REPLACE FUNCTION public.handle_new_workspace_subscription()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, workspace_id, plan, status, max_projects, max_collaborators, features)
  VALUES (
    NEW.owner_id,
    NEW.id,
    'starter',
    'active',
    5,
    3,
    '{"cdn_links": false, "analytics": false, "presentation": false, "version_compare": false, "integrations_figma": false, "integrations_canva": false, "api_access": false, "white_label": false}'::jsonb
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_workspace_created_subscription
  AFTER INSERT ON public.workspaces
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_workspace_subscription();
