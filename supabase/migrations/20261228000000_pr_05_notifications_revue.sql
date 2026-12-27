-- PR-05 : prévenir l'agence des réponses de son client, et ne compter que les sections remplies.
-- Avant : aucune notification n'était créée ; « tout validé » exigeait aussi les sections vides.
-- Rejouable. Aucune donnée existante n'est modifiée.

create or replace function public.notify_review(p_link public.review_links, p_type text, p_title text)
returns void
language sql
volatile
security definer
set search_path = public
as $$
  insert into public.notifications (user_id, type, title, link_page, link_param)
  select p.id, p_type, left(p_title, 200), 'brand', bb.slug
    from public.brand_books bb
    join public.profiles p on p.id = p_link.created_by
   where bb.id = p_link.brand_book_id;
$$;

revoke execute on function public.notify_review(public.review_links, text, text) from public, anon, authenticated;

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

  insert into public.comments (section_id, brand_book_id, user_id, review_link_id, author_name, body)
  values (p_section_id, v_link.brand_book_id, null, v_link.id, v_link.reviewer_name, v_body)
  returning id into v_id;

  select title into v_section from public.sections where id = p_section_id;
  perform public.notify_review(v_link, 'comment', v_link.reviewer_name || ' a commenté « ' || v_section || ' »');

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
  v_section text;
  v_before text;
begin
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    return jsonb_build_object('error', 'invalid_decision');
  end if;

  v_link := public.review_link_for_token(p_token);
  v_err := public.review_write_guard(v_link, p_section_id);
  if v_err is not null then
    return jsonb_build_object('error', v_err);
  end if;

  select title, validation_status into v_section, v_before from public.sections where id = p_section_id;
  update public.sections set validation_status = p_decision where id = p_section_id;

  select bool_and(s.validation_status = 'approved') into v_all_approved
    from public.sections s
    join public.chapters ch on ch.id = s.chapter_id
   where ch.brand_book_id = v_link.brand_book_id
     and exists (select 1 from public.section_blocks b where b.section_id = s.id and b.content <> '{}'::jsonb);
  v_all_approved := coalesce(v_all_approved, false);

  update public.review_links
     set completed_at = case when v_all_approved then coalesce(completed_at, now()) else null end
   where id = v_link.id;

  if v_before is distinct from p_decision then
    perform public.notify_review(
      v_link,
      p_decision,
      v_link.reviewer_name || case when p_decision = 'approved' then ' a validé « ' else ' demande une modification sur « ' end || v_section || ' »'
    );
  end if;
  if v_all_approved and v_link.completed_at is null then
    perform public.notify_review(v_link, 'approved', v_link.reviewer_name || ' a validé toutes les sections. Vous pouvez publier.');
  end if;

  return jsonb_build_object('ok', true, 'completed', v_all_approved);
end;
$$;

revoke execute on function public.add_review_comment(text, uuid, text) from public;
revoke execute on function public.set_review_decision(text, uuid, text) from public;
grant execute on function public.add_review_comment(text, uuid, text) to anon, authenticated;
grant execute on function public.set_review_decision(text, uuid, text) to anon, authenticated;
