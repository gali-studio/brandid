-- PR-14 : en revue, le client regarde et commente ; il ne reçoit l'adresse des fichiers
-- que si la marque a une licence valide. Rejouable.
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
  v_downloads boolean;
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

  v_downloads := public.has_publish_licence(v_bb.id);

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
                                       'content', case when v_downloads or b.block_type::text <> 'file' then b.content
                                                       else (b.content::jsonb - 'url') || '{"locked": true}'::jsonb end,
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
    'downloads', v_downloads,
    'chapters', v_chapters,
    'comments', v_comments
  );
end;
$$;

revoke execute on function public.get_review_content(text) from public;
grant execute on function public.get_review_content(text) to anon, authenticated;
