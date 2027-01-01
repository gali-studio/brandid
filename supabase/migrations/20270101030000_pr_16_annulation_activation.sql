-- PR-16 : annuler une activation payée, avec motif. Le paiement reste enregistré ; aucun remboursement
-- n'est fait ici. La licence d'un pack peut être rendue à la facture. À appliquer après PR-15. Rejouable.

alter table public.payments
  add column if not exists cancelled_at timestamptz,
  add column if not exists cancel_reason text;
alter table public.payment_seats
  add column if not exists cancelled_at timestamptz,
  add column if not exists cancel_reason text,
  add column if not exists released boolean not null default false;
alter table public.payment_seats drop constraint if exists payment_seats_payment_id_brand_book_id_key;
create unique index if not exists payment_seats_active_idx
  on public.payment_seats (payment_id, brand_book_id) where cancelled_at is null;

-- La dernière activation payée d'une marque, celle qu'une annulation retire.
create or replace function public.admin_last_activation(p_brand_book_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  select jsonb_build_object(
           'payment_id', p.id, 'seat_id', a.seat_id, 'provider', p.provider, 'offer', p.offer,
           'amount_xof', p.amount_xof, 'activated_at', a.at,
           'reference', case when p.provider = 'manual' then substring(p.provider_transaction_id from 8) end)
    into v
    from (
      select s.id as seat_id, s.payment_id, s.assigned_at as at
        from public.payment_seats s
       where s.brand_book_id = p_brand_book_id and s.cancelled_at is null
      union all
      select null, q.id, q.settled_at
        from public.payments q
       where q.brand_book_id = p_brand_book_id and q.status = 'accepted' and not q.is_test and q.cancelled_at is null
         and not exists (select 1 from public.payment_seats s where s.payment_id = q.id)
    ) a
    join public.payments p on p.id = a.payment_id
   order by a.at desc
   limit 1;
  return v;
end;
$$;

create or replace function public.admin_cancel_activation(p_brand_book_id uuid, p_reason text, p_release boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_reason text := trim(coalesce(p_reason, ''));
  v_lic public.licences;
  v_act jsonb;
  v_end timestamptz;
  v_status public.licence_status;
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if length(v_reason) < 3 or length(v_reason) > 200 then
    return jsonb_build_object('error', 'reason');
  end if;
  select * into v_lic from public.licences where brand_book_id = p_brand_book_id for update;
  if not found or v_lic.status <> 'active' or v_lic.period_end <= now() then
    return jsonb_build_object('error', 'not_paid');
  end if;
  v_act := public.admin_last_activation(p_brand_book_id);
  if v_act is null then
    return jsonb_build_object('error', 'no_payment');
  end if;

  if v_act->>'seat_id' is not null then
    update public.payment_seats
       set cancelled_at = now(), cancel_reason = v_reason, released = coalesce(p_release, false)
     where id = (v_act->>'seat_id')::uuid;
  else
    update public.payments set cancelled_at = now(), cancel_reason = v_reason
     where id = (v_act->>'payment_id')::uuid;
  end if;

  -- On retire l'année accordée. S'il ne reste rien, « expired » coupe la page sans délai de grâce.
  v_end := v_lic.period_end - interval '1 year';
  if v_end <= now() then
    v_end := now();
    v_status := 'expired';
  elsif public.admin_last_activation(p_brand_book_id) is null then
    v_status := 'beta'; -- le temps restant venait d'un accès bêta
  else
    v_status := 'active';
  end if;
  update public.licences set status = v_status, period_end = v_end, updated_at = now() where id = v_lic.id;

  insert into public.admin_actions (admin_id, action, brand_book_id, details)
  values (auth.uid(), 'cancel_activation', p_brand_book_id, jsonb_build_object(
    'reason', v_reason, 'payment_id', v_act->>'payment_id', 'released', coalesce(p_release, false),
    'previous_end', v_lic.period_end, 'new_end', v_end));
  return jsonb_build_object('ok', true, 'status', v_status, 'period_end', v_end);
end;
$$;

-- Attribution et liste des packs : une licence rendue redevient disponible.
create or replace function public.admin_assign_pack_seat(p_payment_id uuid, p_brand_book_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_pay public.payments;
  v_lic public.licences;
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  select * into v_pay from public.payments
   where id = p_payment_id and provider = 'manual' and status = 'accepted' for update;
  if not found or not exists (select 1 from public.brand_books where id = p_brand_book_id and workspace_id = v_pay.workspace_id) then
    return jsonb_build_object('error', 'brands');
  end if;
  if v_pay.settled_at + interval '1 year' <= now() then
    return jsonb_build_object('error', 'too_late');
  end if;
  if exists (select 1 from public.payment_seats where payment_id = v_pay.id and brand_book_id = p_brand_book_id and cancelled_at is null) then
    return jsonb_build_object('error', 'already');
  end if;
  if (select count(*) from public.payment_seats where payment_id = v_pay.id and not released) >= v_pay.seats then
    return jsonb_build_object('error', 'full');
  end if;
  v_lic := public.activate_licence(p_brand_book_id, interval '1 year');
  insert into public.payment_seats (payment_id, brand_book_id) values (v_pay.id, p_brand_book_id);
  insert into public.admin_actions (admin_id, action, brand_book_id, details)
  values (auth.uid(), 'assign_pack_seat', p_brand_book_id, jsonb_build_object('payment_id', v_pay.id, 'offer', v_pay.offer));
  return jsonb_build_object('ok', true, 'period_end', v_lic.period_end);
end;
$$;

create or replace function public.admin_list_open_packs()
returns table (payment_id uuid, workspace_id uuid, offer text, reference text, remaining bigint, deadline timestamptz, brand_book_ids uuid[])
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
    select p.id, p.workspace_id, p.offer, substring(p.provider_transaction_id from 8),
           p.seats - count(s.id) filter (where not s.released), p.settled_at + interval '1 year',
           coalesce(array_agg(s.brand_book_id) filter (where s.brand_book_id is not null and s.cancelled_at is null), '{}')
      from public.payments p
      left join public.payment_seats s on s.payment_id = p.id
     where p.provider = 'manual' and p.status = 'accepted'
       and p.settled_at + interval '1 year' > now()
     group by p.id
    having p.seats > count(s.id) filter (where not s.released) and (p.seats > 1 or bool_or(s.released))
     order by p.settled_at;
end;
$$;

revoke execute on function public.admin_last_activation(uuid) from public, anon;
grant execute on function public.admin_last_activation(uuid) to authenticated;
revoke execute on function public.admin_cancel_activation(uuid, text, boolean) from public, anon;
grant execute on function public.admin_cancel_activation(uuid, text, boolean) to authenticated;
