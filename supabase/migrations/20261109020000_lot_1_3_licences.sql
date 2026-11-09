-- BrandId — Phase 1, lot 1.3 : licences de publication
-- Décisions : D2 (licence annuelle par marque), D21 (1 marque = 1 brand book),
-- T3 (licence écrite par le serveur uniquement). Spec phase 1, lot 1.3.

-- 1. Statut de licence
do $$ begin
  create type public.licence_status as enum ('beta', 'active', 'grace', 'expired');
exception when duplicate_object then null; end $$;

-- 2. Licences : une par brand book (D21)
create table if not exists public.licences (
  id uuid primary key default gen_random_uuid(),
  brand_book_id uuid not null unique references public.brand_books(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  status public.licence_status not null,
  period_start timestamptz not null default now(),
  period_end timestamptz not null,
  payer text not null default 'creator' check (payer in ('creator', 'brand')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Paiements (alimentés par le webhook CinetPay, phase 4)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  licence_id uuid references public.licences(id) on delete set null,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  amount_xof integer not null check (amount_xof >= 0),
  provider text not null default 'cinetpay',
  provider_transaction_id text not null unique,
  status text not null check (status in ('pending', 'accepted', 'refused')),
  raw jsonb,
  created_at timestamptz not null default now()
);

alter table public.licences enable row level security;
alter table public.payments enable row level security;

-- Droits : lecture seule pour les propriétaires, écriture par le service role uniquement.
revoke all on table public.licences from anon, authenticated;
revoke all on table public.payments from anon, authenticated;
grant select on table public.licences to authenticated;
grant select on table public.payments to authenticated;
grant select, insert, update, delete on table public.licences to service_role;
grant select, insert, update, delete on table public.payments to service_role;

drop policy if exists "Owners read own licences" on public.licences;
create policy "Owners read own licences" on public.licences
  for select to authenticated
  using (workspace_id in (select id from public.workspaces where owner_id = auth.uid()));

drop policy if exists "Owners read own payments" on public.payments;
create policy "Owners read own payments" on public.payments
  for select to authenticated
  using (workspace_id in (select id from public.workspaces where owner_id = auth.uid()));
-- Aucune politique INSERT / UPDATE / DELETE.

-- 4. Licence valide pour publier : beta ou active, non échue.
create or replace function public.has_publish_licence(p_brand_book_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.licences l
    where l.brand_book_id = p_brand_book_id
      and l.status in ('beta', 'active')
      and l.period_end > now()
  );
$$;
revoke all on function public.has_publish_licence(uuid) from public;
grant execute on function public.has_publish_licence(uuid) to authenticated, service_role;

-- 5. Publication refusée côté serveur sans licence valide.
create or replace function public.enforce_publish_licence()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published')
     and not public.has_publish_licence(new.id) then
    raise exception 'LICENCE_REQUIRED: une licence active ou bêta est requise pour publier ce brand book'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists brand_books_enforce_publish_licence on public.brand_books;
create trigger brand_books_enforce_publish_licence
  before insert or update of status on public.brand_books
  for each row execute function public.enforce_publish_licence();

-- 6. Attribution d'une licence bêta (service role uniquement, via l'Edge Function admin-grant-beta).
create or replace function public.grant_beta_licence(p_brand_book_id uuid, p_months int)
returns public.licences
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ws uuid;
  v_lic public.licences;
begin
  if p_months is null or p_months < 1 or p_months > 12 then
    raise exception 'p_months doit être compris entre 1 et 12';
  end if;
  select workspace_id into v_ws from public.brand_books where id = p_brand_book_id;
  if v_ws is null then
    raise exception 'Brand book introuvable';
  end if;
  insert into public.licences (brand_book_id, workspace_id, status, period_start, period_end)
  values (p_brand_book_id, v_ws, 'beta', now(), now() + make_interval(months => p_months))
  on conflict (brand_book_id) do update
    set status = 'beta',
        period_end = greatest(public.licences.period_end, excluded.period_end),
        updated_at = now()
  returning * into v_lic;
  return v_lic;
end;
$$;
revoke all on function public.grant_beta_licence(uuid, int) from public, anon, authenticated;
grant execute on function public.grant_beta_licence(uuid, int) to service_role;

-- 7. Brand books déjà publiés : licence bêta jusqu'au lancement (2 mars 2027, PROPOSED, décision Q6)
--    pour ne pas couper les liens existants (1 brand book au 9 nov. 2026).
insert into public.licences (brand_book_id, workspace_id, status, period_start, period_end)
select bb.id, bb.workspace_id, 'beta', now(), timestamptz '2027-03-02 23:59:59+00'
from public.brand_books bb
where bb.status = 'published'
on conflict (brand_book_id) do nothing;

-- 8. Contenu public : refuser si la licence n'est ni beta, ni active, ni grace,
--    ou si elle est échue depuis plus de 30 jours (lecture seule pendant la grâce).
create or replace function public.get_public_content(p_token text, p_unlock text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_pc public.publication_configs%rowtype;
  v_bb public.brand_books%rowtype;
  v_chapters jsonb;
begin
  if p_token is null or length(p_token) > 128 then
    return jsonb_build_object('error', 'not_found');
  end if;

  select * into v_pc
  from public.publication_configs
  where token = p_token and revoked_at is null;

  if not found then
    return jsonb_build_object('error', 'not_found');
  end if;

  if v_pc.expires_at is not null and v_pc.expires_at <= now() then
    return jsonb_build_object('error', 'expired', 'expires_at', v_pc.expires_at);
  end if;

  select * into v_bb from public.brand_books where id = v_pc.brand_book_id;
  if not found or v_bb.status <> 'published' then
    return jsonb_build_object('error', 'not_found');
  end if;

  if not exists (
    select 1 from public.licences l
    where l.brand_book_id = v_bb.id
      and l.status in ('beta', 'active', 'grace')
      and l.period_end + interval '30 days' > now()
  ) then
    return jsonb_build_object(
      'error', 'licence_expired',
      'brand', jsonb_build_object('name', v_bb.name, 'primary_color', v_bb.primary_color)
    );
  end if;

  if v_pc.password_hash is not null then
    if p_unlock is null or not exists (
      select 1 from public.publication_unlocks u
      where u.publication_id = v_pc.id
        and u.unlock_token = p_unlock
        and u.expires_at > now()
    ) then
      return jsonb_build_object(
        'locked', true,
        'brand', jsonb_build_object('name', v_bb.name, 'primary_color', v_bb.primary_color)
      );
    end if;
  end if;

  select coalesce(jsonb_agg(ch_json order by ch_sort), '[]'::jsonb) into v_chapters
  from (
    select ch.sort_order as ch_sort,
           jsonb_build_object(
             'id', ch.id,
             'title', ch.title,
             'sort_order', ch.sort_order,
             'sections', coalesce((
               select jsonb_agg(
                        jsonb_build_object(
                          'id', s.id,
                          'chapter_id', s.chapter_id,
                          'title', s.title,
                          'sort_order', s.sort_order,
                          'content_type', s.content_type,
                          'content_json', s.content_json,
                          'validation_status', s.validation_status,
                          'blocks', coalesce((
                            select jsonb_agg(
                                     jsonb_build_object(
                                       'id', b.id,
                                       'section_id', b.section_id,
                                       'block_type', b.block_type,
                                       'position', b.position,
                                       'content', b.content,
                                       'width', b.width,
                                       'height', b.height
                                     ) order by b.position)
                            from public.section_blocks b
                            where b.section_id = s.id
                          ), '[]'::jsonb)
                        ) order by s.sort_order)
               from public.sections s
               where s.chapter_id = ch.id
             ), '[]'::jsonb)
           ) as ch_json
    from public.chapters ch
    where ch.brand_book_id = v_bb.id
      and (
        v_pc.scope = 'full'
        or coalesce(array_length(v_pc.selected_ids, 1), 0) = 0
        or ch.id::text = any (v_pc.selected_ids)
      )
  ) t;

  return jsonb_build_object(
    'brand_book', jsonb_build_object(
      'id', v_bb.id,
      'name', v_bb.name,
      'slug', v_bb.slug,
      'description', v_bb.description,
      'primary_color', v_bb.primary_color,
      'sector', v_bb.sector,
      'country', v_bb.country,
      'updated_at', v_bb.updated_at
    ),
    'config', jsonb_build_object(
      'id', v_pc.id,
      'scope', v_pc.scope,
      'selected_ids', to_jsonb(v_pc.selected_ids),
      'link_name', v_pc.link_name,
      'expires_at', v_pc.expires_at,
      'protected', v_pc.password_hash is not null
    ),
    'chapters', v_chapters
  );
end;
$$;

revoke all on function public.get_public_content(text, text) from public;
grant execute on function public.get_public_content(text, text) to anon, authenticated;

-- 9. Ancien abonnement : plus modifiable depuis le navigateur (un utilisateur pouvait
--    se donner le plan « studio »). Création automatique à la création du workspace.
drop policy if exists "Users can insert own subscription" on public.subscriptions;
drop policy if exists "Users can update own subscription" on public.subscriptions;
revoke insert, update, delete on table public.subscriptions from anon, authenticated;

create or replace function public.create_default_subscription()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.subscriptions (user_id, workspace_id)
  select new.owner_id, new.id
  where not exists (select 1 from public.subscriptions s where s.workspace_id = new.id);
  return new;
end;
$$;

drop trigger if exists on_workspace_created_subscription on public.workspaces;
create trigger on_workspace_created_subscription
  after insert on public.workspaces
  for each row execute function public.create_default_subscription();
