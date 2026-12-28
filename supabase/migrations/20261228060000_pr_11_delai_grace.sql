-- PR-11 (D41) : à l'échéance d'une licence, le lien public reste en ligne 15 jours (30 auparavant),
-- puis une page d'expiration donne le nom de l'agence et, si elle l'a renseigné, son email de contact.
-- Aucun contenu n'est supprimé. L'email de connexion n'est jamais montré. Rejouable.

alter table public.workspaces add column if not exists contact_email text;
alter table public.workspaces drop constraint if exists workspaces_contact_email_check;
alter table public.workspaces
  add constraint workspaces_contact_email_check
  check (contact_email is null or (length(contact_email) <= 254 and contact_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'));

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
      and l.period_end + interval '15 days' > now()
  ) then
    return jsonb_build_object(
      'error', 'licence_expired',
      'brand', jsonb_build_object('name', v_bb.name, 'primary_color', v_bb.primary_color),
      'agency', (select jsonb_build_object('name', w.name, 'contact', w.contact_email)
                   from public.workspaces w where w.id = v_bb.workspace_id)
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
      'layout', v_pc.layout,
      'expires_at', v_pc.expires_at,
      'protected', v_pc.password_hash is not null
    ),
    'chapters', v_chapters
  );
end;
$$;

revoke all on function public.get_public_content(text, text) from public;
grant execute on function public.get_public_content(text, text) to anon, authenticated;
