-- Lot 4.3a — Revue client par lien (côté serveur).
-- Spécification : SPEC_REVUE_CLIENT.md (Project BRANDID), décisions du 27 déc. 2026 :
--   email du réviseur obligatoire ; lien valable 30 jours ; un lien actif par réviseur ;
--   « tout validé » = simple indicateur (completed_at) ; commentaires dans la table comments.
-- Le réviseur n'a pas de compte : tout accès passe par des fonctions SECURITY DEFINER
-- qui vérifient le jeton. Aucune table n'est ouverte au rôle anon.

-- 1. Liens de revue ---------------------------------------------------------------

create table if not exists public.review_links (
  id uuid primary key default gen_random_uuid(),
  brand_book_id uuid not null references public.brand_books(id) on delete cascade,
  token_hash text not null unique,
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 80),
  reviewer_email text not null check (char_length(reviewer_email) between 3 and 254),
  created_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists review_links_brand_book_idx on public.review_links (brand_book_id);

alter table public.review_links enable row level security;

revoke all on table public.review_links from anon, authenticated;
-- Lecture par le propriétaire, sans le hachage du jeton.
grant select (id, brand_book_id, reviewer_name, reviewer_email, created_by, expires_at,
              revoked_at, completed_at, created_at)
  on public.review_links to authenticated;
grant all on table public.review_links to service_role;

drop policy if exists "Owners read review links of own brand_books" on public.review_links;
create policy "Owners read review links of own brand_books"
  on public.review_links for select to authenticated
  using (brand_book_id in (
    select bb.id from public.brand_books bb
    join public.workspaces w on w.id = bb.workspace_id
    where w.owner_id = auth.uid()
  ));

-- 2. Journal des actions du réviseur (limitation de débit) -------------------------

create table if not exists public.review_actions (
  id bigserial primary key,
  review_link_id uuid not null references public.review_links(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists review_actions_lookup on public.review_actions (review_link_id, created_at);

alter table public.review_actions enable row level security;
revoke all on table public.review_actions from anon, authenticated;
grant all on table public.review_actions to service_role;
grant usage, select on sequence public.review_actions_id_seq to service_role;

-- 3. Commentaires des réviseurs dans la table comments ----------------------------

alter table public.comments alter column user_id drop not null;
alter table public.comments
  add column if not exists review_link_id uuid references public.review_links(id) on delete cascade,
  add column if not exists author_name text;

alter table public.comments drop constraint if exists comments_author_check;
alter table public.comments
  add constraint comments_author_check
  check ((user_id is not null) <> (review_link_id is not null));

-- Les politiques existantes restent valables : l'insertion par un compte exige
-- user_id = auth.uid(), donc un compte ne peut pas écrire au nom d'un réviseur.

-- 4. Fonctions utilitaires internes -----------------------------------------------

create or replace function public.review_token_hash(p_token text)
returns text
language sql
immutable
set search_path = public
as $$
  select encode(extensions.digest(p_token, 'sha256'), 'hex');
$$;

revoke execute on function public.review_token_hash(text) from public, anon, authenticated;

-- Renvoie le lien valide correspondant au jeton, ou null.
create or replace function public.review_link_for_token(p_token text)
returns public.review_links
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_link public.review_links%rowtype;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{48}$' then
    return null;
  end if;
  select * into v_link from public.review_links
  where token_hash = public.review_token_hash(p_token);
  if not found or v_link.revoked_at is not null then
    return null;
  end if;
  return v_link;
end;
$$;

revoke execute on function public.review_link_for_token(text) from public, anon, authenticated;

-- 5. Créateur : créer et révoquer un lien ------------------------------------------

create or replace function public.create_review_link(
  p_brand_book_id uuid,
  p_reviewer_name text,
  p_reviewer_email text
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_reviewer_name, ''));
  v_email text := lower(btrim(coalesce(p_reviewer_email, '')));
  v_token text;
  v_id uuid;
  v_expires timestamptz := now() + interval '30 days';
begin
  if v_uid is null then
    return jsonb_build_object('error', 'unauthenticated');
  end if;

  if not exists (
    select 1 from public.brand_books bb
    join public.workspaces w on w.id = bb.workspace_id
    where bb.id = p_brand_book_id and w.owner_id = v_uid
  ) then
    return jsonb_build_object('error', 'forbidden');
  end if;

  if char_length(v_name) not between 1 and 80 then
    return jsonb_build_object('error', 'invalid_name');
  end if;

  if char_length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('error', 'invalid_email');
  end if;

  -- Un lien actif par réviseur : l'ancien lien de ce réviseur est révoqué.
  update public.review_links
     set revoked_at = now()
   where brand_book_id = p_brand_book_id
     and lower(reviewer_email) = v_email
     and revoked_at is null;

  v_token := encode(extensions.gen_random_bytes(24), 'hex');

  insert into public.review_links (brand_book_id, token_hash, reviewer_name, reviewer_email, created_by, expires_at)
  values (p_brand_book_id, public.review_token_hash(v_token), v_name, v_email, v_uid, v_expires)
  returning id into v_id;

  -- Le jeton brut n'est renvoyé qu'ici et n'est jamais stocké.
  return jsonb_build_object('id', v_id, 'token', v_token, 'expires_at', v_expires);
end;
$$;

create or replace function public.revoke_review_link(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return jsonb_build_object('error', 'unauthenticated');
  end if;

  update public.review_links rl
     set revoked_at = now()
   where rl.id = p_id
     and rl.revoked_at is null
     and exists (
       select 1 from public.brand_books bb
       join public.workspaces w on w.id = bb.workspace_id
       where bb.id = rl.brand_book_id and w.owner_id = auth.uid()
     );

  if not found then
    return jsonb_build_object('error', 'not_found');
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- 6. Réviseur : lire, commenter, décider ------------------------------------------

create or replace function public.get_review_content(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_link public.review_links%rowtype;
  v_bb public.brand_books%rowtype;
  v_chapters jsonb;
  v_comments jsonb;
begin
  v_link := public.review_link_for_token(p_token);
  if v_link.id is null then
    return jsonb_build_object('error', 'not_found');
  end if;
  if v_link.expires_at <= now() then
    return jsonb_build_object('error', 'expired', 'expires_at', v_link.expires_at);
  end if;

  select * into v_bb from public.brand_books where id = v_link.brand_book_id;
  if not found then
    return jsonb_build_object('error', 'not_found');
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
  ) t;

  -- Commentaires de ce réviseur et réponses du créateur à ces commentaires.
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id,
           'section_id', c.section_id,
           'parent_id', c.parent_id,
           'body', c.body,
           'from_reviewer', c.review_link_id is not null,
           'author_name', case when c.review_link_id is not null then c.author_name else v_bb.name end,
           'resolved', c.resolved_at is not null,
           'created_at', c.created_at
         ) order by c.created_at), '[]'::jsonb)
    into v_comments
    from public.comments c
   where c.brand_book_id = v_bb.id
     and (c.review_link_id = v_link.id
          or c.parent_id in (select c2.id from public.comments c2 where c2.review_link_id = v_link.id));

  return jsonb_build_object(
    'brand_book', jsonb_build_object(
      'id', v_bb.id,
      'name', v_bb.name,
      'description', v_bb.description,
      'primary_color', v_bb.primary_color,
      'sector', v_bb.sector,
      'updated_at', v_bb.updated_at
    ),
    'review', jsonb_build_object(
      'reviewer_name', v_link.reviewer_name,
      'expires_at', v_link.expires_at,
      'completed', v_link.completed_at is not null
    ),
    'chapters', v_chapters,
    'comments', v_comments
  );
end;
$$;

-- Contrôles communs aux écritures du réviseur. Renvoie un code d'erreur ou null.
create or replace function public.review_write_guard(p_link public.review_links, p_section_id uuid)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if p_link.id is null then
    return 'not_found';
  end if;
  if p_link.expires_at <= now() then
    return 'expired';
  end if;
  if not exists (
    select 1 from public.sections s
    join public.chapters ch on ch.id = s.chapter_id
    where s.id = p_section_id and ch.brand_book_id = p_link.brand_book_id
  ) then
    return 'section_not_found';
  end if;
  if (select count(*) from public.review_actions a
       where a.review_link_id = p_link.id
         and a.created_at > now() - interval '15 minutes') >= 30 then
    return 'rate_limited';
  end if;
  insert into public.review_actions (review_link_id) values (p_link.id);
  return null;
end;
$$;

revoke execute on function public.review_write_guard(public.review_links, uuid) from public, anon, authenticated;

create or replace function public.add_review_comment(p_token text, p_section_id uuid, p_body text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_link public.review_links%rowtype;
  v_body text := btrim(coalesce(p_body, ''));
  v_err text;
  v_id uuid;
begin
  v_link := public.review_link_for_token(p_token);
  v_err := public.review_write_guard(v_link, p_section_id);
  if v_err is not null then
    return jsonb_build_object('error', v_err);
  end if;
  if char_length(v_body) not between 1 and 2000 then
    return jsonb_build_object('error', 'invalid_body');
  end if;

  insert into public.comments (section_id, brand_book_id, user_id, review_link_id, author_name, body)
  values (p_section_id, v_link.brand_book_id, null, v_link.id, v_link.reviewer_name, v_body)
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.set_review_decision(p_token text, p_section_id uuid, p_decision text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_link public.review_links%rowtype;
  v_err text;
  v_all_approved boolean;
begin
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    return jsonb_build_object('error', 'invalid_decision');
  end if;

  v_link := public.review_link_for_token(p_token);
  v_err := public.review_write_guard(v_link, p_section_id);
  if v_err is not null then
    return jsonb_build_object('error', v_err);
  end if;

  update public.sections set validation_status = p_decision where id = p_section_id;

  select bool_and(s.validation_status = 'approved') into v_all_approved
    from public.sections s
    join public.chapters ch on ch.id = s.chapter_id
   where ch.brand_book_id = v_link.brand_book_id;

  update public.review_links
     set completed_at = case when coalesce(v_all_approved, false) then coalesce(completed_at, now()) else null end
   where id = v_link.id;

  return jsonb_build_object('ok', true, 'completed', coalesce(v_all_approved, false));
end;
$$;

-- 7. Droits d'exécution -----------------------------------------------------------

revoke execute on function public.create_review_link(uuid, text, text) from public, anon;
revoke execute on function public.revoke_review_link(uuid) from public, anon;
revoke execute on function public.get_review_content(text) from public;
revoke execute on function public.add_review_comment(text, uuid, text) from public;
revoke execute on function public.set_review_decision(text, uuid, text) from public;

grant execute on function public.create_review_link(uuid, text, text) to authenticated;
grant execute on function public.revoke_review_link(uuid) to authenticated;
grant execute on function public.get_review_content(text) to anon, authenticated;
grant execute on function public.add_review_comment(text, uuid, text) to anon, authenticated;
grant execute on function public.set_review_decision(text, uuid, text) to anon, authenticated;
