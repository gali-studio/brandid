
-- Fix brand_books policies: drop restrictive, recreate as permissive
DROP POLICY IF EXISTS "Users can view own workspace brand_books" ON public.brand_books;
DROP POLICY IF EXISTS "Users can insert own workspace brand_books" ON public.brand_books;
DROP POLICY IF EXISTS "Users can update own workspace brand_books" ON public.brand_books;
DROP POLICY IF EXISTS "Users can delete own workspace brand_books" ON public.brand_books;
DROP POLICY IF EXISTS "Public can view by share_token" ON public.brand_books;

CREATE POLICY "Users can view own workspace brand_books" ON public.brand_books FOR SELECT TO authenticated
USING (workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own workspace brand_books" ON public.brand_books FOR INSERT TO authenticated
WITH CHECK (workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own workspace brand_books" ON public.brand_books FOR UPDATE TO authenticated
USING (workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own workspace brand_books" ON public.brand_books FOR DELETE TO authenticated
USING (workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Public can view by share_token" ON public.brand_books FOR SELECT TO anon, authenticated
USING (share_token IS NOT NULL AND status = 'published');

-- Fix workspaces policies
DROP POLICY IF EXISTS "Owners can view own workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can insert workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can update own workspaces" ON public.workspaces;

CREATE POLICY "Owners can view own workspaces" ON public.workspaces FOR SELECT TO authenticated
USING (auth.uid() = owner_id);

CREATE POLICY "Owners can insert workspaces" ON public.workspaces FOR INSERT TO authenticated
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update own workspaces" ON public.workspaces FOR UPDATE TO authenticated
USING (auth.uid() = owner_id);

-- Fix subscriptions policies
DROP POLICY IF EXISTS "Users can view own subscription" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can update own subscription" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can insert own subscription" ON public.subscriptions;

CREATE POLICY "Users can view own subscription" ON public.subscriptions FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update own subscription" ON public.subscriptions FOR UPDATE TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can insert own subscription" ON public.subscriptions FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

-- Fix profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

-- Fix chapters policies
DROP POLICY IF EXISTS "Users can view chapters of own brand_books" ON public.chapters;
DROP POLICY IF EXISTS "Users can insert chapters for own brand_books" ON public.chapters;
DROP POLICY IF EXISTS "Users can update chapters of own brand_books" ON public.chapters;
DROP POLICY IF EXISTS "Users can delete chapters of own brand_books" ON public.chapters;

CREATE POLICY "Users can view chapters of own brand_books" ON public.chapters FOR SELECT TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert chapters for own brand_books" ON public.chapters FOR INSERT TO authenticated
WITH CHECK (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can update chapters of own brand_books" ON public.chapters FOR UPDATE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can delete chapters of own brand_books" ON public.chapters FOR DELETE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

-- Fix sections policies
DROP POLICY IF EXISTS "Users can view sections of own brand_books" ON public.sections;
DROP POLICY IF EXISTS "Users can insert sections for own brand_books" ON public.sections;
DROP POLICY IF EXISTS "Users can update sections of own brand_books" ON public.sections;
DROP POLICY IF EXISTS "Users can delete sections of own brand_books" ON public.sections;
DROP POLICY IF EXISTS "Public can view sections of published brand_books" ON public.sections;

CREATE POLICY "Users can view sections of own brand_books" ON public.sections FOR SELECT TO authenticated
USING (chapter_id IN (SELECT ch.id FROM chapters ch JOIN brand_books bb ON bb.id = ch.brand_book_id JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert sections for own brand_books" ON public.sections FOR INSERT TO authenticated
WITH CHECK (chapter_id IN (SELECT ch.id FROM chapters ch JOIN brand_books bb ON bb.id = ch.brand_book_id JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can update sections of own brand_books" ON public.sections FOR UPDATE TO authenticated
USING (chapter_id IN (SELECT ch.id FROM chapters ch JOIN brand_books bb ON bb.id = ch.brand_book_id JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can delete sections of own brand_books" ON public.sections FOR DELETE TO authenticated
USING (chapter_id IN (SELECT ch.id FROM chapters ch JOIN brand_books bb ON bb.id = ch.brand_book_id JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Public can view sections of published brand_books" ON public.sections FOR SELECT TO anon, authenticated
USING (chapter_id IN (SELECT ch.id FROM chapters ch JOIN brand_books bb ON bb.id = ch.brand_book_id WHERE bb.status = 'published' AND bb.share_token IS NOT NULL));

-- Fix notifications policies
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can insert own notifications" ON public.notifications;

CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can insert own notifications" ON public.notifications FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

-- Fix remaining tables
DROP POLICY IF EXISTS "Users can view assets of own brand_books" ON public.assets;
DROP POLICY IF EXISTS "Users can insert assets for own brand_books" ON public.assets;
DROP POLICY IF EXISTS "Users can update assets of own brand_books" ON public.assets;
DROP POLICY IF EXISTS "Users can delete assets of own brand_books" ON public.assets;

CREATE POLICY "Users can view assets of own brand_books" ON public.assets FOR SELECT TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert assets for own brand_books" ON public.assets FOR INSERT TO authenticated
WITH CHECK (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can update assets of own brand_books" ON public.assets FOR UPDATE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can delete assets of own brand_books" ON public.assets FOR DELETE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

-- Fix comments
DROP POLICY IF EXISTS "Users can view comments of own brand_books" ON public.comments;
DROP POLICY IF EXISTS "Users can insert comments for own brand_books" ON public.comments;
DROP POLICY IF EXISTS "Users can update own comments" ON public.comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON public.comments;

CREATE POLICY "Users can view comments of own brand_books" ON public.comments FOR SELECT TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert comments for own brand_books" ON public.comments FOR INSERT TO authenticated
WITH CHECK (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()) AND user_id = auth.uid());

CREATE POLICY "Users can update own comments" ON public.comments FOR UPDATE TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can delete own comments" ON public.comments FOR DELETE TO authenticated
USING (user_id = auth.uid());

-- Fix workspace_members
DROP POLICY IF EXISTS "Owners can manage workspace members" ON public.workspace_members;
DROP POLICY IF EXISTS "Members can view own membership" ON public.workspace_members;
DROP POLICY IF EXISTS "Anyone can view by invitation_token" ON public.workspace_members;
DROP POLICY IF EXISTS "Invited users can accept invitation" ON public.workspace_members;

CREATE POLICY "Owners can manage workspace members" ON public.workspace_members FOR ALL TO authenticated
USING (workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid()))
WITH CHECK (workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid()));

CREATE POLICY "Members can view own membership" ON public.workspace_members FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Anyone can view by invitation_token" ON public.workspace_members FOR SELECT TO anon, authenticated
USING (invitation_token IS NOT NULL);

CREATE POLICY "Invited users can accept invitation" ON public.workspace_members FOR UPDATE TO authenticated
USING (invited_email IS NOT NULL AND status = 'pending')
WITH CHECK (user_id = auth.uid());

-- Fix remaining tables
DROP POLICY IF EXISTS "Users can view access_sessions of own brand_books" ON public.access_sessions;
DROP POLICY IF EXISTS "Users can insert access_sessions" ON public.access_sessions;

CREATE POLICY "Users can view access_sessions of own brand_books" ON public.access_sessions FOR SELECT TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert access_sessions" ON public.access_sessions FOR INSERT TO authenticated
WITH CHECK (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

-- Fix brand_score_history
DROP POLICY IF EXISTS "Users can view own brand_score_history" ON public.brand_score_history;
DROP POLICY IF EXISTS "Users can insert own brand_score_history" ON public.brand_score_history;

CREATE POLICY "Users can view own brand_score_history" ON public.brand_score_history FOR SELECT TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert own brand_score_history" ON public.brand_score_history FOR INSERT TO authenticated
WITH CHECK (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

-- Fix live_cdn_links
DROP POLICY IF EXISTS "Users can view cdn_links of own brand_books" ON public.live_cdn_links;
DROP POLICY IF EXISTS "Users can insert cdn_links for own brand_books" ON public.live_cdn_links;
DROP POLICY IF EXISTS "Users can update cdn_links of own brand_books" ON public.live_cdn_links;
DROP POLICY IF EXISTS "Users can delete cdn_links of own brand_books" ON public.live_cdn_links;

CREATE POLICY "Users can view cdn_links of own brand_books" ON public.live_cdn_links FOR SELECT TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert cdn_links for own brand_books" ON public.live_cdn_links FOR INSERT TO authenticated
WITH CHECK (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can update cdn_links of own brand_books" ON public.live_cdn_links FOR UPDATE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can delete cdn_links of own brand_books" ON public.live_cdn_links FOR DELETE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

-- Fix publication_configs
DROP POLICY IF EXISTS "Users can view publication_configs of own brand_books" ON public.publication_configs;
DROP POLICY IF EXISTS "Users can insert publication_configs for own brand_books" ON public.publication_configs;
DROP POLICY IF EXISTS "Users can update publication_configs of own brand_books" ON public.publication_configs;
DROP POLICY IF EXISTS "Users can delete publication_configs of own brand_books" ON public.publication_configs;

CREATE POLICY "Users can view publication_configs of own brand_books" ON public.publication_configs FOR SELECT TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can insert publication_configs for own brand_books" ON public.publication_configs FOR INSERT TO authenticated
WITH CHECK (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can update publication_configs of own brand_books" ON public.publication_configs FOR UPDATE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

CREATE POLICY "Users can delete publication_configs of own brand_books" ON public.publication_configs FOR DELETE TO authenticated
USING (brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid()));

-- Fix brand_book_invitations
DROP POLICY IF EXISTS "Users can manage own workspace invitations" ON public.brand_book_invitations;

CREATE POLICY "Users can manage own workspace invitations" ON public.brand_book_invitations FOR ALL TO authenticated
USING (workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid()));

-- Fix session_section_views
DROP POLICY IF EXISTS "Users can view session_section_views via session" ON public.session_section_views;
DROP POLICY IF EXISTS "Users can insert session_section_views" ON public.session_section_views;

CREATE POLICY "Users can view session_section_views via session" ON public.session_section_views FOR SELECT TO authenticated
USING (session_id IN (SELECT s.id FROM access_sessions s WHERE s.brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid())));

CREATE POLICY "Users can insert session_section_views" ON public.session_section_views FOR INSERT TO authenticated
WITH CHECK (session_id IN (SELECT s.id FROM access_sessions s WHERE s.brand_book_id IN (SELECT bb.id FROM brand_books bb JOIN workspaces w ON w.id = bb.workspace_id WHERE w.owner_id = auth.uid())));
