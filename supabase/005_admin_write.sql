-- ClaimDesk 005: super admin can manage everything (add / edit / delete cases, payments, notes,
-- companies and members). Run AFTER 004_admin.sql. Safe to run more than once.
-- Only users listed in public.platform_admins pass these checks. Everyone else is unaffected.

-- 1. Full access on data tables for platform admins (in addition to the normal per-company rules)
do $$
declare t text;
begin
  foreach t in array array['organizations','cases','case_payments','case_activity','case_letters','case_evidence','organization_invites']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_platform_admin_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin())', t || '_platform_admin_write', t);
  end loop;
end $$;

-- 2. Members: assign / change role / remove (also keeps profiles.organization_id in step)
create or replace function public.admin_set_member(p_org uuid, p_user uuid, p_role text default 'member')
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'Not authorised' using errcode = '42501'; end if;
  if p_role not in ('owner','admin','member') then raise exception 'Invalid role'; end if;
  insert into public.organization_members (organization_id, user_id, role)
  values (p_org, p_user, p_role)
  on conflict (organization_id, user_id) do update set role = excluded.role;
  insert into public.profiles (id, organization_id)
  values (p_user, p_org)
  on conflict (id) do update set organization_id = coalesce(public.profiles.organization_id, excluded.organization_id);
end $$;
revoke all on function public.admin_set_member(uuid, uuid, text) from public, anon;
grant execute on function public.admin_set_member(uuid, uuid, text) to authenticated;

create or replace function public.admin_remove_member(p_org uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_other uuid;
begin
  if not public.is_platform_admin() then raise exception 'Not authorised' using errcode = '42501'; end if;
  delete from public.organization_members where organization_id = p_org and user_id = p_user;
  select organization_id into v_other from public.organization_members where user_id = p_user order by created_at limit 1;
  update public.profiles set organization_id = v_other where id = p_user and organization_id = p_org;
end $$;
revoke all on function public.admin_remove_member(uuid, uuid) from public, anon;
grant execute on function public.admin_remove_member(uuid, uuid) to authenticated;

-- 3. Bug fix: deleting a case (or company) that has payments used to fail, because the payments trigger tried to
--    log an activity row for a case that was being deleted in the same statement.
create or replace function public.payments_sync_trigger()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_case uuid := coalesce(new.case_id, old.case_id);
  v_org  uuid := coalesce(new.organization_id, old.organization_id);
begin
  if not exists (select 1 from public.cases where id = v_case) then
    return null; -- the case itself is being deleted
  end if;

  update public.cases
     set recovered_amount = coalesce((select sum(amount) from public.case_payments where case_id = v_case), 0)
   where id = v_case;

  if tg_op = 'INSERT' then
    perform public.log_activity(v_case, v_org, 'payment',
      'Payment received: ' || new.currency || ' ' || to_char(new.amount, 'FM999,999,990.00')
        || coalesce(' from ' || new.payer, ''),
      jsonb_build_object('payment_id', new.id, 'amount', new.amount));
  elsif tg_op = 'DELETE' then
    perform public.log_activity(v_case, v_org, 'payment',
      'Payment removed: ' || old.currency || ' ' || to_char(old.amount, 'FM999,999,990.00'));
  end if;
  return null;
end $$;
