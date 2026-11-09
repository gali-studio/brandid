-- BrandId — Phase 1, lot 1.2 : contenu public servi par fonction serveur
-- Prérequis : lot 1.1 (colonne publication_configs.revoked_at).
-- Le contrôle de licence (étape 2 de la spec) est ajouté au lot 1.3,
-- quand la table licences existera.

-- 1. Sessions de déverrouillage d'un lien protégé par mot de passe.
create table if not exists public.publication_unlocks (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publication_configs(id) on delete cascade,
  unlock_token text not null unique,
  expires_at timestamptz not null default now() + interval '12 hours',
  created_at timestamptz not null default now()
);
alter table public.publication_unlocks enable row level security;
-- Aucune politique : accès réservé au service role et aux fonctions SECURITY DEFINER.

-- 2. Tentatives de mot de passe (limite : 10 par lien et par IP hachée en 15 minutes).
create table if not exists public.publication_unlock_attempts (
  id bigserial primary key,
  publication_id uuid not null references public.publication_configs(id) on delete cascade,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists publication_unlock_attempts_lookup
  on public.publication_unlock_attempts (publication_id, ip_hash, created_at);
alter table public.publication_unlock_attempts enable row level security;
-- Aucune politique : accès réservé au service role.

-- Droits explicites : service role (Edge Function verify-publication-password) uniquement.
revoke all on table public.publication_unlocks from anon, authenticated;
revoke all on table public.publication_unlock_attempts from anon, authenticated;
grant select, insert, delete on table public.publication_unlocks to service_role;
grant select, insert, delete on table public.publication_unlock_attempts to service_role;
grant usage, select on sequence public.publication_unlock_attempts_id_seq to service_role;

-- 3. Fonction unique d'accès au contenu publié.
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

  -- Lot 1.3 : refuser ici si la licence n'est ni beta, ni active, ni en période de grâce.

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

-- 4. Anciennes fonctions publiques : elles ne vérifiaient ni la révocation ni le
--    statut publié. Plus utilisées par le front ; retirées aux rôles client.
revoke execute on function public.get_brand_book_by_publication_token(text) from public, anon, authenticated;
revoke execute on function public.get_public_brand_book(text) from public, anon, authenticated;
