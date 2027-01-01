-- PR-15 : le paiement manuel enregistre l'offre et son montant, sert plusieurs marques, et garde
-- les licences d'un pack qui restent à attribuer dans l'année (D26). Rejouable.

alter table public.payments
  add column if not exists offer text,
  add column if not exists seats integer not null default 1;

create table if not exists public.payment_seats (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  brand_book_id uuid references public.brand_books(id) on delete set null, -- une marque supprimée ne rend pas la licence
  assigned_at timestamptz not null default now(),
  unique (payment_id, brand_book_id)
);
alter table public.payment_seats enable row level security;
revoke all on table public.payment_seats from anon, authenticated;
grant select, insert on table public.payment_seats to service_role;

-- Enregistrer une facture réglée. Le prix des offres de la grille vient d'ici, jamais du navigateur.
create or replace function public.admin_record_pack_payment(
  p_offer text, p_reference text, p_brand_book_ids uuid[], p_seats int default null, p_amount int default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ref text := trim(coalesce(p_reference, ''));
  v_ids uuid[];
  v_seats int;
  v_amount int;
  v_ws uuid;
  v_found int;
  v_spaces int;
  v_pay uuid;
  v_id uuid;
  v_lic public.licences;
  v_end timestamptz;
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if length(v_ref) < 3 or length(v_ref) > 60 then
    return jsonb_build_object('error', 'reference');
  end if;
  case p_offer
    when 'unit' then v_seats := 1; v_amount := 35000;
    when 'studio' then v_seats := 5; v_amount := 150000;
    when 'agence' then v_seats := 15; v_amount := 360000;
    when 'premium' then v_seats := p_seats; v_amount := p_amount;
    else return jsonb_build_object('error', 'offer');
  end case;
  if v_seats is null or v_amount is null or v_amount <= 0 or (p_offer = 'premium' and (v_seats <= 15 or v_seats > 500)) then
    return jsonb_build_object('error', 'premium');
  end if;
  select array_agg(distinct x) into v_ids from unnest(p_brand_book_ids) x where x is not null;
  if v_ids is null or cardinality(v_ids) > v_seats then
    return jsonb_build_object('error', 'brands');
  end if;
  select count(*), count(distinct workspace_id), (array_agg(workspace_id))[1]
    into v_found, v_spaces, v_ws
    from public.brand_books where id = any (v_ids);
  if v_found <> cardinality(v_ids) or v_spaces <> 1 then
    return jsonb_build_object('error', 'brands');
  end if;
  if exists (select 1 from public.payments where provider_transaction_id = 'manual:' || v_ref) then
    return jsonb_build_object('error', 'duplicate');
  end if;

  insert into public.payments (workspace_id, brand_book_id, created_by, amount_xof, provider, provider_transaction_id,
                               status, settled_at, offer, seats)
  values (v_ws, v_ids[1], auth.uid(), v_amount, 'manual', 'manual:' || v_ref, 'accepted', now(), p_offer, v_seats)
  returning id into v_pay;
  foreach v_id in array v_ids loop
    v_lic := public.activate_licence(v_id, interval '1 year');
    insert into public.payment_seats (payment_id, brand_book_id) values (v_pay, v_id);
    update public.payments set licence_id = coalesce(licence_id, v_lic.id) where id = v_pay;
    v_end := v_lic.period_end;
  end loop;
  insert into public.admin_actions (admin_id, action, brand_book_id, details)
  values (auth.uid(), 'record_payment', v_ids[1], jsonb_build_object(
    'reference', v_ref, 'offer', p_offer, 'amount_xof', v_amount, 'seats', v_seats, 'brand_book_ids', to_jsonb(v_ids)));
  return jsonb_build_object('ok', true, 'period_end', v_end, 'activated', cardinality(v_ids),
                            'remaining', v_seats - cardinality(v_ids));
end;
$$;

-- L'ancien appel (une marque, 35 000 F) reste valable tant que l'ancienne page est en ligne.
create or replace function public.admin_record_payment(p_brand_book_id uuid, p_reference text)
returns jsonb
language sql
volatile
security definer
set search_path = public
as $$
  select public.admin_record_pack_payment('unit', p_reference, array[p_brand_book_id]);
$$;

-- Attribuer plus tard une licence d'un pack.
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
  if exists (select 1 from public.payment_seats where payment_id = v_pay.id and brand_book_id = p_brand_book_id) then
    return jsonb_build_object('error', 'already');
  end if;
  if (select count(*) from public.payment_seats where payment_id = v_pay.id) >= v_pay.seats then
    return jsonb_build_object('error', 'full');
  end if;
  v_lic := public.activate_licence(p_brand_book_id, interval '1 year');
  insert into public.payment_seats (payment_id, brand_book_id) values (v_pay.id, p_brand_book_id);
  insert into public.admin_actions (admin_id, action, brand_book_id, details)
  values (auth.uid(), 'assign_pack_seat', p_brand_book_id, jsonb_build_object('payment_id', v_pay.id, 'offer', v_pay.offer));
  return jsonb_build_object('ok', true, 'period_end', v_lic.period_end);
end;
$$;

-- Les packs qui ont encore des licences à attribuer.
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
           p.seats - count(s.id), p.settled_at + interval '1 year',
           coalesce(array_agg(s.brand_book_id) filter (where s.brand_book_id is not null), '{}')
      from public.payments p
      left join public.payment_seats s on s.payment_id = p.id
     where p.provider = 'manual' and p.status = 'accepted' and p.seats > 1
       and p.settled_at + interval '1 year' > now()
     group by p.id
    having p.seats > count(s.id)
     order by p.settled_at;
end;
$$;

-- La liste des marques dit aussi à quel espace de travail chacune appartient.
drop function if exists public.admin_list_brand_books();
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
  licence_end timestamptz,
  workspace_id uuid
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
           l.status::text, l.period_end, w.id
      from public.brand_books bb
      join public.workspaces w on w.id = bb.workspace_id
      left join auth.users u on u.id = w.owner_id
      left join public.licences l on l.brand_book_id = bb.id
     order by bb.created_at desc;
end;
$$;

revoke execute on function public.admin_list_brand_books() from public, anon;
grant execute on function public.admin_list_brand_books() to authenticated;
revoke execute on function public.admin_record_pack_payment(text, text, uuid[], int, int) from public, anon;
grant execute on function public.admin_record_pack_payment(text, text, uuid[], int, int) to authenticated;
revoke execute on function public.admin_record_payment(uuid, text) from public, anon;
grant execute on function public.admin_record_payment(uuid, text) to authenticated;
revoke execute on function public.admin_assign_pack_seat(uuid, uuid) from public, anon;
grant execute on function public.admin_assign_pack_seat(uuid, uuid) to authenticated;
revoke execute on function public.admin_list_open_packs() from public, anon;
grant execute on function public.admin_list_open_packs() to authenticated;
