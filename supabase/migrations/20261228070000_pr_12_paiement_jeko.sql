-- PR-12 (T24, D39 option A) : paiement d'une licence par Jèko, et paiement manuel enregistré par l'administrateur.
-- Une licence n'est activée que par ces fonctions, jamais par le navigateur. Rejouable. La table payments est vide.

-- 1. Paiements ------------------------------------------------------------------------------

alter table public.payments alter column provider set default 'jeko';
alter table public.payments alter column provider_transaction_id drop not null;
alter table public.payments
  add column if not exists brand_book_id uuid references public.brand_books(id) on delete set null,
  add column if not exists created_by uuid,
  add column if not exists method text,
  add column if not exists is_test boolean not null default false,
  add column if not exists failure_reason text,
  add column if not exists checked_at timestamptz,
  add column if not exists settled_at timestamptz;
create index if not exists payments_pending_idx on public.payments (created_at) where status = 'pending';

-- 2. Activation : un an de plus, à partir de la fin en cours si elle n'est pas passée -----------

create or replace function public.activate_licence(p_brand_book_id uuid, p_duration interval)
returns public.licences
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ws uuid;
  v_lic public.licences;
begin
  select workspace_id into v_ws from public.brand_books where id = p_brand_book_id;
  if v_ws is null then
    raise exception 'Brand book introuvable';
  end if;
  insert into public.licences (brand_book_id, workspace_id, status, period_start, period_end)
  values (p_brand_book_id, v_ws, 'active', now(), now() + p_duration)
  on conflict (brand_book_id) do update
    set status = 'active',
        period_end = greatest(public.licences.period_end, now()) + p_duration,
        updated_at = now()
  returning * into v_lic;
  return v_lic;
end;
$$;

-- 3. Création : le prix vient d'ici, jamais du navigateur ----------------------------------------

create or replace function public.payment_create(p_user uuid, p_brand_book_id uuid, p_method text, p_test boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_bb public.brand_books%rowtype;
  v_id uuid;
  v_amount integer := case when p_test then 100 else 35000 end;
begin
  if p_method is null or p_method not in ('wave', 'orange', 'mtn', 'moov', 'djamo') then
    return jsonb_build_object('error', 'method');
  end if;
  select bb.* into v_bb
    from public.brand_books bb join public.workspaces w on w.id = bb.workspace_id
   where bb.id = p_brand_book_id and w.owner_id = p_user;
  if not found then
    return jsonb_build_object('error', 'forbidden');
  end if;
  -- Mode test : 100 F, réservé aux administrateurs, un jour de licence.
  if p_test and not exists (select 1 from public.platform_admins where user_id = p_user) then
    return jsonb_build_object('error', 'closed');
  end if;
  if not p_test and exists (
    select 1 from public.licences
     where brand_book_id = v_bb.id and status = 'active' and period_end > now() + interval '60 days'
  ) then
    return jsonb_build_object('error', 'already_active');
  end if;
  if (select count(*) from public.payments where created_by = p_user and created_at > now() - interval '15 minutes') >= 8 then
    return jsonb_build_object('error', 'rate_limited');
  end if;

  insert into public.payments (workspace_id, brand_book_id, created_by, amount_xof, provider, method, status, is_test)
  values (v_bb.workspace_id, v_bb.id, p_user, v_amount, 'jeko', p_method, 'pending', p_test)
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'amount_xof', v_amount, 'slug', v_bb.slug);
end;
$$;

-- 4. Clôture : une seule activation par paiement, même si Jèko notifie deux fois ------------------
--    Un paiement réussi après un abandon est honoré : le client a payé.

create or replace function public.payment_settle(p_id uuid, p_success boolean, p_reason text default null)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_pay public.payments;
  v_lic public.licences;
begin
  select * into v_pay from public.payments where id = p_id for update;
  if not found then
    return 'not_found';
  end if;
  if v_pay.status = 'accepted' then
    return 'accepted';
  end if;
  if not p_success then
    update public.payments
       set status = 'refused', failure_reason = left(p_reason, 60), settled_at = now()
     where id = p_id;
    return 'refused';
  end if;
  if v_pay.brand_book_id is not null then
    v_lic := public.activate_licence(v_pay.brand_book_id, case when v_pay.is_test then interval '1 day' else interval '1 year' end);
  end if;
  update public.payments
     set status = 'accepted', failure_reason = null, settled_at = now(), licence_id = v_lic.id
   where id = p_id;
  return 'accepted';
end;
$$;

-- 5. Vérifications auprès de Jèko : réservées une à une, pour ne jamais dépasser ses limites --------

create or replace function public.payments_claim(p_id uuid default null)
returns table (id uuid, provider_transaction_id text, amount_xof integer, created_at timestamptz)
language sql
volatile
security definer
set search_path = public
as $$
  update public.payments p set checked_at = now()
   where p.id in (
     select c.id from public.payments c
      where c.provider = 'jeko' and c.provider_transaction_id is not null
        and case when p_id is not null
              then c.id = p_id and c.status <> 'accepted'
                   and coalesce(c.checked_at, '-infinity'::timestamptz) < now() - interval '3 seconds'
              else c.status = 'pending' and c.created_at < now() - interval '2 minutes'
                   and coalesce(c.checked_at, '-infinity'::timestamptz)
                       < now() - case when c.created_at > now() - interval '1 hour' then interval '4 minutes' else interval '1 hour' end
            end
      order by c.checked_at nulls first
      limit 20
      for update skip locked)
  returning p.id, p.provider_transaction_id, p.amount_xof, p.created_at;
$$;

-- 6. Paiement manuel (clients hors Côte d'Ivoire, facture Zoho Books) -------------------------------

create or replace function public.admin_record_payment(p_brand_book_id uuid, p_reference text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ref text := trim(coalesce(p_reference, ''));
  v_lic public.licences;
begin
  if not public.is_platform_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if length(v_ref) < 3 or length(v_ref) > 60 then
    return jsonb_build_object('error', 'reference');
  end if;
  if exists (select 1 from public.payments where provider_transaction_id = 'manual:' || v_ref) then
    return jsonb_build_object('error', 'duplicate');
  end if;
  v_lic := public.activate_licence(p_brand_book_id, interval '1 year');
  insert into public.payments (licence_id, workspace_id, brand_book_id, created_by, amount_xof, provider, provider_transaction_id, status, settled_at)
  values (v_lic.id, v_lic.workspace_id, p_brand_book_id, auth.uid(), 35000, 'manual', 'manual:' || v_ref, 'accepted', now());
  insert into public.admin_actions (admin_id, action, brand_book_id, details)
  values (auth.uid(), 'record_payment', p_brand_book_id, jsonb_build_object('reference', v_ref, 'period_end', v_lic.period_end));
  return jsonb_build_object('ok', true, 'period_end', v_lic.period_end);
end;
$$;

-- 7. Droits ------------------------------------------------------------------------------------------

revoke execute on function public.activate_licence(uuid, interval) from public, anon, authenticated;
revoke execute on function public.payment_create(uuid, uuid, text, boolean) from public, anon, authenticated;
revoke execute on function public.payment_settle(uuid, boolean, text) from public, anon, authenticated;
revoke execute on function public.payments_claim(uuid) from public, anon, authenticated;
revoke execute on function public.admin_record_payment(uuid, text) from public, anon;
grant execute on function public.payment_create(uuid, uuid, text, boolean) to service_role;
grant execute on function public.payment_settle(uuid, boolean, text) to service_role;
grant execute on function public.payments_claim(uuid) to service_role;
grant execute on function public.admin_record_payment(uuid, text) to authenticated;

-- 8. Rapprochement : Jèko n'insiste que trois secondes et ne signale pas les échecs -------------------
--    Aucun appel tant qu'aucun paiement n'est en attente.

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') and exists (select 1 from pg_extension where extname = 'pg_net') then
    perform cron.schedule('rapprochement-jeko', '*/5 * * * *', $cron$
      select net.http_post(
        url := 'https://cqocxigrihvvmitshbin.supabase.co/functions/v1/jeko/reconcile',
        headers := '{"Content-Type": "application/json"}'::jsonb,
        body := '{}'::jsonb)
      where exists (select 1 from public.payments where status = 'pending' and created_at < now() - interval '2 minutes')
    $cron$);
  end if;
end;
$$;
