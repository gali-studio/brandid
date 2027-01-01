-- PR-18 : emails de suppression de compte, d'accès bêta, d'activation et d'échéance de licence.
-- Rien n'est inséré par l'application : la base désigne les envois à partir de son état, et retient
-- chacun d'eux pour ne l'envoyer qu'une fois. Rejouable.

create table if not exists public.system_emails (
  key text primary key,
  sent_at timestamptz not null default now()
);
alter table public.system_emails enable row level security;
revoke all on table public.system_emails from public, anon, authenticated;
grant all on table public.system_emails to service_role;

-- Tout ce qui est à envoyer maintenant, déjà envoyé ou non.
create or replace function public.system_emails_due()
returns table (key text, kind text, email text, data jsonb)
language sql
stable
security definer
set search_path = public
as $$
  -- Suppression de compte demandée.
  select 'deletion:' || d.user_id || ':' || extract(epoch from d.requested_at)::bigint, 'deletion', u.email::text,
         jsonb_build_object('end', d.delete_after)
    from public.account_deletions d join auth.users u on u.id = d.user_id
   where d.delete_after > now()

  union all
  -- Accès bêta ouvert et échéances (30 jours, 7 jours, jour J). Une licence annulée ('expired') ne relance pas.
  select k.kind || ':' || l.id || ':' || to_char(l.period_end at time zone 'UTC', 'YYYY-MM-DD'), k.kind, u.email::text,
         jsonb_build_object('slug', bb.slug, 'brand', bb.name, 'end', l.period_end, 'beta', l.status = 'beta')
    from public.licences l
    join public.brand_books bb on bb.id = l.brand_book_id
    join public.workspaces w on w.id = bb.workspace_id
    join auth.users u on u.id = w.owner_id
    cross join lateral (
      select 'beta' as kind where l.status = 'beta' and l.period_end > now()
      union all
      select case
               when l.period_end > now() + interval '30 days' then null
               when l.period_end > now() + interval '7 days' then 'exp30'
               when l.period_end > now() then 'exp7'
               when l.period_end > now() - interval '2 days' then 'expired'
             end
       where l.status in ('active', 'beta', 'grace') and l.updated_at < now() - interval '1 day'
    ) k
   where k.kind is not null
     and not exists (select 1 from public.account_deletions d where d.user_id = w.owner_id)

  union all
  -- Paiement reçu, en ligne ou sur facture, seul ou en pack.
  select 'paid:' || p.id || ':' || bb.id, 'paid', u.email::text,
         jsonb_build_object('slug', bb.slug, 'brand', bb.name, 'end', l.period_end,
           'amount', case when coalesce(p.seats, 1) = 1 then p.amount_xof end,
           'reference', case when p.provider <> 'jeko' then p.provider_transaction_id end)
    from public.payments p
    join lateral (
      select p.brand_book_id as brand_book_id, coalesce(p.settled_at, p.created_at) as at
       where not exists (select 1 from public.payment_seats s where s.payment_id = p.id)
      union all
      select s.brand_book_id, s.assigned_at from public.payment_seats s
       where s.payment_id = p.id and s.cancelled_at is null
    ) x on x.at > now() - interval '2 days'
    join public.brand_books bb on bb.id = x.brand_book_id
    join public.workspaces w on w.id = bb.workspace_id
    join auth.users u on u.id = w.owner_id
    join public.licences l on l.brand_book_id = bb.id and l.status = 'active' and l.period_end > now()
   where p.status = 'accepted' and p.cancelled_at is null and not coalesce(p.is_test, false);
$$;

-- Désigne les envois à faire et les retient aussitôt : deux passages ne les prennent jamais deux fois.
create or replace function public.system_emails_claim()
returns table (key text, kind text, email text, data jsonb)
language sql
volatile
security definer
set search_path = public
as $$
  with due as (
    select d.* from public.system_emails_due() d
     where d.email is not null and not exists (select 1 from public.system_emails s where s.key = d.key)
     limit 20
  ), claimed as (
    insert into public.system_emails (key) select distinct due.key from due
    on conflict do nothing
    returning system_emails.key
  )
  select distinct on (due.key) due.key, due.kind, due.email, due.data from due join claimed on claimed.key = due.key;
$$;

-- Envoi refusé : il sera repris au passage suivant.
create or replace function public.system_emails_release(p_key text)
returns void
language sql
volatile
security definer
set search_path = public
as $$
  delete from public.system_emails where key = p_key;
$$;

revoke execute on function public.system_emails_due() from public, anon, authenticated;
revoke execute on function public.system_emails_claim() from public, anon, authenticated;
revoke execute on function public.system_emails_release(text) from public, anon, authenticated;
grant execute on function public.system_emails_claim() to service_role;
grant execute on function public.system_emails_release(text) to service_role;

-- À la première application seulement : ne rien envoyer de ce qui précède.
insert into public.system_emails (key)
select distinct d.key from public.system_emails_due() d
 where not exists (select 1 from public.system_emails)
on conflict do nothing;

-- La tâche passe désormais toutes les 5 minutes sans condition : les échéances ne créent aucune ligne à surveiller.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') and exists (select 1 from pg_extension where extname = 'pg_net') then
    perform cron.schedule('email-reponses-client', '*/5 * * * *', $cron$
      select net.http_post(
        url := 'https://cqocxigrihvvmitshbin.supabase.co/functions/v1/review-digest',
        headers := '{"Content-Type": "application/json"}'::jsonb,
        body := '{}'::jsonb)
    $cron$);
  end if;
end;
$$;
