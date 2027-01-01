-- PR-13 : suppression d'un compte à la demande, 30 jours après, annulée par une reconnexion. Rejouable.

-- 1. Demandes. Pas de clé étrangère vers auth.users : la ligne survit au compte tant que ses fichiers ne sont pas effacés.
create table if not exists public.account_deletions (
  user_id uuid primary key,
  requested_at timestamptz not null default now(),
  delete_after timestamptz not null
);
alter table public.account_deletions enable row level security;
revoke all on table public.account_deletions from public, anon, authenticated;
grant select on table public.account_deletions to authenticated;
drop policy if exists "Chacun voit sa demande" on public.account_deletions;
create policy "Chacun voit sa demande" on public.account_deletions
  for select to authenticated using (auth.uid() = user_id);

-- 2. Les paiements sont des pièces comptables : ils restent quand l'agence est supprimée.
alter table public.payments alter column workspace_id drop not null;
alter table public.payments drop constraint if exists payments_workspace_id_fkey;
alter table public.payments add constraint payments_workspace_id_fkey
  foreign key (workspace_id) references public.workspaces(id) on delete set null;

-- 3. Demander : seul le propriétaire, en recopiant le nom de son espace de travail.
create or replace function public.request_account_deletion(p_workspace_name text)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_after timestamptz := now() + interval '30 days';
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from public.workspaces where owner_id = auth.uid() and btrim(name) = btrim(p_workspace_name)) then
    raise exception 'workspace_name_mismatch';
  end if;
  insert into public.account_deletions (user_id, requested_at, delete_after)
  values (auth.uid(), now(), v_after)
  on conflict (user_id) do update set requested_at = excluded.requested_at, delete_after = excluded.delete_after;
  return v_after;
end;
$$;

-- 4. Annuler : seulement après une nouvelle connexion, jamais depuis une session restée ouverte.
create or replace function public.cancel_account_deletion()
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  delete from public.account_deletions d
   using auth.users u
   where d.user_id = auth.uid() and u.id = d.user_id and u.last_sign_in_at > d.requested_at;
  return found;
end;
$$;

-- 5. Effacement, réservé à la fonction « account-purge » ------------------------------------
create or replace function public.accounts_due()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select d.user_id from public.account_deletions d
    left join auth.users u on u.id = d.user_id
   where d.delete_after <= now() and (u.id is null or u.last_sign_in_at is null or u.last_sign_in_at <= d.requested_at)
$$;

create or replace function public.purge_account(p_user_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.accounts_due() a where a = p_user_id) then raise exception 'account_not_due'; end if;
  update public.brand_book_invitations set invited_by = null where invited_by = p_user_id;
  delete from auth.users where id = p_user_id;
end;
$$;

-- Un fichier encore cité par la marque d'une autre agence n'est pas effacé.
create or replace function public.file_still_used(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.assets where strpos(file_url, p_path) > 0)
      or exists (select 1 from public.section_blocks where strpos(content::text, p_path) > 0)
$$;

revoke execute on function public.request_account_deletion(text) from public, anon;
revoke execute on function public.cancel_account_deletion() from public, anon;
grant execute on function public.request_account_deletion(text) to authenticated;
grant execute on function public.cancel_account_deletion() to authenticated;
revoke execute on function public.accounts_due() from public, anon, authenticated;
revoke execute on function public.purge_account(uuid) from public, anon, authenticated;
revoke execute on function public.file_still_used(text) from public, anon, authenticated;
grant execute on function public.accounts_due() to service_role;
grant execute on function public.purge_account(uuid) to service_role;
grant execute on function public.file_still_used(text) to service_role;

-- 6. Chaque nuit ------------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') and exists (select 1 from pg_extension where extname = 'pg_net') then
    perform cron.schedule('suppression-comptes', '37 3 * * *', $cron$
      select net.http_post(
        url := 'https://cqocxigrihvvmitshbin.supabase.co/functions/v1/account-purge',
        headers := '{"Content-Type": "application/json"}'::jsonb,
        body := '{}'::jsonb)
      where exists (select 1 from public.account_deletions where delete_after <= now())
    $cron$);
  end if;
end;
$$;
