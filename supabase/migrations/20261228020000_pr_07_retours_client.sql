-- PR-07 : traiter les retours du client.
-- 1. Le propriétaire marque un commentaire comme traité, y compris celui de son client (la RLS ne couvre que les siens).
-- 2. Plafond d'actions du réviseur porté de 30 à 150 par quart d'heure : un brand book de 30 sections l'atteignait
--    par une relecture normale. Les commentaires gardent leur propre plafond de 30.
-- Rejouable. Aucune donnée existante n'est modifiée.

create or replace function public.resolve_comment(p_id uuid, p_resolved boolean)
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

  update public.comments c
     set resolved_at = case when coalesce(p_resolved, true) then coalesce(c.resolved_at, now()) else null end
   where c.id = p_id
     and exists (
       select 1 from public.brand_books bb
       join public.workspaces w on w.id = bb.workspace_id
       where bb.id = c.brand_book_id and w.owner_id = auth.uid()
     );
  if not found then
    return jsonb_build_object('error', 'not_found');
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.resolve_comment(uuid, boolean) from public, anon;
grant execute on function public.resolve_comment(uuid, boolean) to authenticated;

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
         and a.created_at > now() - interval '15 minutes') >= 150 then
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
  v_section text;
begin
  v_link := public.review_link_for_token(p_token);
  v_err := public.review_write_guard(v_link, p_section_id);
  if v_err is not null then
    return jsonb_build_object('error', v_err);
  end if;
  if char_length(v_body) not between 1 and 2000 then
    return jsonb_build_object('error', 'invalid_body');
  end if;
  if (select count(*) from public.comments c
       where c.review_link_id = v_link.id
         and c.created_at > now() - interval '15 minutes') >= 30 then
    return jsonb_build_object('error', 'rate_limited');
  end if;

  insert into public.comments (section_id, brand_book_id, user_id, review_link_id, author_name, body)
  values (p_section_id, v_link.brand_book_id, null, v_link.id, v_link.reviewer_name, v_body)
  returning id into v_id;

  select title into v_section from public.sections where id = p_section_id;
  perform public.notify_review(v_link, 'comment', v_link.reviewer_name || ' a commenté « ' || v_section || ' »');

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

revoke execute on function public.add_review_comment(text, uuid, text) from public;
grant execute on function public.add_review_comment(text, uuid, text) to anon, authenticated;
