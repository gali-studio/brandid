-- PR-17 : prévenir l'agence par email quand son client répond. Les réponses sont regroupées : un email
-- par marque, après 10 minutes de calme ou au plus tard au bout d'une heure. Rejouable.

do $$
begin
  if not exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'notifications' and column_name = 'emailed_at') then
    alter table public.notifications add column emailed_at timestamptz;
    -- Ne jamais envoyer l'historique.
    update public.notifications set emailed_at = now();
  end if;
end;
$$;

create index if not exists notifications_to_email_idx on public.notifications (created_at)
  where emailed_at is null and link_page = 'brand';

-- Désigne les envois à faire et les marque aussitôt : deux passages ne les prennent jamais deux fois.
create or replace function public.review_emails_claim()
returns table (email text, slug text, brand_name text, ids uuid[], titles text[])
language sql
volatile
security definer
set search_path = public
as $$
  with due as (
    select n.user_id, n.link_param
      from public.notifications n
     where n.emailed_at is null and n.link_page = 'brand' and n.type in ('comment', 'approved', 'rejected')
       and not coalesce(n.read, false) and n.created_at > now() - interval '24 hours'
     group by n.user_id, n.link_param
    having max(n.created_at) < now() - interval '10 minutes' or min(n.created_at) < now() - interval '1 hour'
     limit 20
  ), claimed as (
    update public.notifications n set emailed_at = now()
      from due d
     where n.user_id = d.user_id and n.link_param = d.link_param
       and n.emailed_at is null and n.link_page = 'brand' and n.type in ('comment', 'approved', 'rejected')
       and not coalesce(n.read, false) and n.created_at > now() - interval '24 hours'
    returning n.id, n.user_id, n.link_param, n.title, n.created_at
  )
  select u.email::text, c.link_param, coalesce(max(b.name)::text, c.link_param),
         array_agg(c.id order by c.created_at), array_agg(c.title order by c.created_at)
    from claimed c
    join auth.users u on u.id = c.user_id
    left join lateral (
      select bb.name from public.brand_books bb join public.workspaces w on w.id = bb.workspace_id
       where bb.slug = c.link_param and w.owner_id = c.user_id limit 1) b on true
   where u.email is not null
   group by u.email, c.link_param;
$$;

-- Envoi refusé : les réponses seront reprises au passage suivant.
create or replace function public.review_emails_release(p_ids uuid[])
returns void
language sql
volatile
security definer
set search_path = public
as $$
  update public.notifications set emailed_at = null where id = any (p_ids);
$$;

revoke execute on function public.review_emails_claim() from public, anon, authenticated;
revoke execute on function public.review_emails_release(uuid[]) from public, anon, authenticated;
grant execute on function public.review_emails_claim() to service_role;
grant execute on function public.review_emails_release(uuid[]) to service_role;

-- Toutes les 5 minutes, et seulement s'il y a quelque chose à envoyer.
-- L'adresse est celle de la base de travail : à changer si la production change de projet.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') and exists (select 1 from pg_extension where extname = 'pg_net') then
    perform cron.schedule('email-reponses-client', '*/5 * * * *', $cron$
      select net.http_post(
        url := 'https://cqocxigrihvvmitshbin.supabase.co/functions/v1/review-digest',
        headers := '{"Content-Type": "application/json"}'::jsonb,
        body := '{}'::jsonb)
      where exists (select 1 from public.notifications
                     where emailed_at is null and link_page = 'brand' and type in ('comment', 'approved', 'rejected')
                       and not coalesce(read, false) and created_at > now() - interval '24 hours')
    $cron$);
  end if;
end;
$$;
