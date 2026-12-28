-- PR-08 : rendre vraies les durées de conservation annoncées dans la politique de confidentialité (§ 5).
-- Exécution chaque nuit. Rejouable. Ne touche ni aux comptes, ni aux marques, ni aux fichiers.

create or replace function public.purge_expired_data()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ip bigint; v_unlocks bigint; v_actions bigint; v_mails bigint; v_visits bigint; v_links bigint;
begin
  delete from public.publication_unlock_attempts where created_at < now() - interval '30 days';
  get diagnostics v_ip = row_count;
  delete from public.publication_unlocks where expires_at < now() - interval '30 days';
  get diagnostics v_unlocks = row_count;
  delete from public.review_actions where created_at < now() - interval '30 days';
  get diagnostics v_actions = row_count;
  delete from public.email_send_log where created_at < now() - interval '12 months';
  get diagnostics v_mails = row_count;
  -- Anciennes visites de lecteurs, enregistrées avant l'arrêt du suivi (D22).
  delete from public.access_sessions where created_at < now() - interval '12 months';
  get diagnostics v_visits = row_count;

  -- Relecteurs : 12 mois après la fin du lien, le nom et l'email disparaissent ; les commentaires restent.
  update public.comments c set author_name = 'Client'
    from public.review_links l
   where c.review_link_id = l.id
     and least(l.expires_at, coalesce(l.revoked_at, l.expires_at)) < now() - interval '12 months'
     and c.author_name is distinct from 'Client';
  update public.review_links l
     set reviewer_name = 'Client', reviewer_email = 'efface@brandid.invalid'
   where least(l.expires_at, coalesce(l.revoked_at, l.expires_at)) < now() - interval '12 months'
     and l.reviewer_email <> 'efface@brandid.invalid';
  get diagnostics v_links = row_count;
  -- Les notifications reprennent le nom du relecteur dans leur titre.
  delete from public.notifications where created_at < now() - interval '12 months';

  return jsonb_build_object('ip', v_ip, 'acces', v_unlocks, 'actions', v_actions,
                            'emails', v_mails, 'visites', v_visits, 'relecteurs', v_links);
end;
$$;

revoke execute on function public.purge_expired_data() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('purge-donnees-expirees', '17 3 * * *', 'select public.purge_expired_data()');
  end if;
end;
$$;
