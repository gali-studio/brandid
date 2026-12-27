-- PR-03 — Retrait des droits directs du rôle anon sur les autres tables du schéma public.
-- Suite de la PR-02. Constat en base (27 déc. 2026) : anon garde tous les droits accordés
-- par défaut par Supabase sur ces 15 tables ; la RLS est la seule barrière.
-- Aucun parcours public n'en dépend : les invitations sont lues par des fonctions
-- SECURITY DEFINER, le profil est créé par le trigger on_auth_user_created, et le suivi
-- des lecteurs est coupé (D22). Droits de authenticated et service_role inchangés.
-- Indépendante de la PR-02. Idempotente.
-- Retour arrière : grant select, insert, update, delete on table … to anon.

revoke all on table
  public.access_sessions,
  public.brand_book_changelog,
  public.brand_book_invitations,
  public.brand_score_history,
  public.comments,
  public.email_send_log,
  public.email_send_state,
  public.email_unsubscribe_tokens,
  public.live_cdn_links,
  public.notifications,
  public.profiles,
  public.session_section_views,
  public.suppressed_emails,
  public.workspace_members,
  public.workspaces
from public, anon;

-- Séquence d'une table déjà fermée à anon (lot 1.2).
revoke all on sequence public.publication_unlock_attempts_id_seq from public, anon;

-- Contrôle : la migration échoue s'il reste un droit, direct ou hérité.
do $$
declare
  t text;
begin
  foreach t in array array[
    'access_sessions', 'brand_book_changelog', 'brand_book_invitations',
    'brand_score_history', 'comments', 'email_send_log', 'email_send_state',
    'email_unsubscribe_tokens', 'live_cdn_links', 'notifications', 'profiles',
    'session_section_views', 'suppressed_emails', 'workspace_members', 'workspaces'
  ] loop
    if has_table_privilege('anon', format('public.%I', t), 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
       or has_any_column_privilege('anon', format('public.%I', t), 'SELECT, INSERT, UPDATE, REFERENCES') then
      raise exception 'anon garde un droit sur public.%', t;
    end if;
  end loop;
end;
$$;
