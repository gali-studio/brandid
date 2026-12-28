-- PR-06 : administration de la bêta (D32) et relecture après modification (D33).
-- Rejouable. Aucune donnée existante n'est modifiée. Le premier administrateur s'ajoute à part.

-- 1. Administrateurs de la plateforme : aucune lecture ni écriture directe -------------

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null,
  action text not null,
  brand_book_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.platform_admins enable row level security;
alter table public.admin_actions enable row level security;
revoke all on table public.platform_admins from anon, authenticated;
revoke all on table public.admin_actions from anon, authenticated;
grant select, insert, delete on table public.platform_admins to service_role;
grant select, insert on table public.admin_actions to service_role;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid());
$$;

-- 2. Liste des marques, sans aucun contenu de brand book --------------------------------

create or replace function public.admin_list_brand_books()
returns table (
  brand_book_id uuid,
  name text,
  status text,
  workspace_name text,
  owner_email text,
  created_at timestamptz,
  sections_total bigint,
  sections_filled bigint,
  licence_status text,
  licence_end timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  return query
    select bb.id, bb.name::text, bb.status::text, w.name::text, u.email::text, bb.created_at,
           (select count(*) from public.sections s join public.chapters c on c.id = s.chapter_id
             where c.brand_book_id = bb.id),
           (select count(*) from public.sections s join public.chapters c on c.id = s.chapter_id
             where c.brand_book_id = bb.id
               and exists (select 1 from public.section_blocks b where b.section_id = s.id and b.content <> '{}'::jsonb)),
           l.status::text, l.period_end
      from public.brand_books bb
      join public.workspaces w on w.id = bb.workspace_id
      left join auth.users u on u.id = w.owner_id
      left join public.licences l on l.brand_book_id = bb.id
     order by bb.created_at desc;
end;
$$;

-- 3. Accorder, prolonger, mettre fin ----------------------------------------------------

create or replace function public.admin_grant_beta(p_brand_book_id uuid, p_months int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_lic public.licences;
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  -- Une licence payée ne doit jamais redevenir un accès bêta.
  if exists (select 1 from public.licences where brand_book_id = p_brand_book_id and status in ('active', 'grace')) then
    return jsonb_build_object('error', 'paid_licence');
  end if;
  v_lic := public.grant_beta_licence(p_brand_book_id, p_months);
  insert into public.admin_actions (admin_id, action, brand_book_id, details)
  values (auth.uid(), 'grant_beta', p_brand_book_id, jsonb_build_object('months', p_months, 'period_end', v_lic.period_end));
  return jsonb_build_object('ok', true, 'period_end', v_lic.period_end);
end;
$$;

create or replace function public.admin_end_beta(p_brand_book_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  update public.licences
     set status = 'expired', period_end = least(period_end, now()), updated_at = now()
   where brand_book_id = p_brand_book_id and status = 'beta';
  if not found then
    return jsonb_build_object('error', 'no_beta');
  end if;
  insert into public.admin_actions (admin_id, action, brand_book_id) values (auth.uid(), 'end_beta', p_brand_book_id);
  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.is_platform_admin() from public, anon;
revoke execute on function public.admin_list_brand_books() from public, anon;
revoke execute on function public.admin_grant_beta(uuid, int) from public, anon;
revoke execute on function public.admin_end_beta(uuid) from public, anon;
grant execute on function public.is_platform_admin() to authenticated;
grant execute on function public.admin_list_brand_books() to authenticated;
grant execute on function public.admin_grant_beta(uuid, int) to authenticated;
grant execute on function public.admin_end_beta(uuid) to authenticated;

-- 4. Une section validée puis modifiée repasse « à relire » (D33) -----------------------

create or replace function public.reopen_section_on_edit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_section uuid;
begin
  if tg_op = 'UPDATE' and new.content is not distinct from old.content then
    return null; -- déplacement ou largeur : le contenu validé n'a pas changé
  elsif tg_op = 'INSERT' and coalesce(new.content, '{}'::jsonb) = '{}'::jsonb then
    return null;
  elsif tg_op = 'DELETE' and coalesce(old.content, '{}'::jsonb) = '{}'::jsonb then
    return null;
  end if;
  if tg_op = 'DELETE' then v_section := old.section_id; else v_section := new.section_id; end if;

  update public.sections set validation_status = 'pending'
   where id = v_section and validation_status = 'approved';
  if found then
    update public.review_links set completed_at = null
     where completed_at is not null
       and brand_book_id = (select c.brand_book_id from public.sections s
                              join public.chapters c on c.id = s.chapter_id where s.id = v_section);
  end if;
  return null;
end;
$$;

revoke execute on function public.reopen_section_on_edit() from public, anon, authenticated;

drop trigger if exists section_blocks_reopen_section on public.section_blocks;
create trigger section_blocks_reopen_section
  after insert or update of content or delete on public.section_blocks
  for each row execute function public.reopen_section_on_edit();
