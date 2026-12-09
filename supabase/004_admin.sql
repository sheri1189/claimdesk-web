-- ClaimDesk 004: platform admin (web admin panel) + website analytics.
-- Run AFTER 001 (schema.sql), 002_evidence.sql and 003_workflow.sql. Safe to run more than once.
--
-- A platform admin can READ everything across all companies (for the /admin web panel).
-- Writes are not opened up: admins still cannot change other companies' data through these policies.

-- ============================================================
-- 1. Platform admins
-- ============================================================
create table if not exists public.platform_admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;

drop policy if exists "platform_admins_self_read" on public.platform_admins;
create policy "platform_admins_self_read" on public.platform_admins
  for select to authenticated using (user_id = auth.uid());

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid());
$$;
revoke all on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;

-- ============================================================
-- 2. Read-only admin policies on every table
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array[
    'organizations','profiles','organization_members','cases','calculations',
    'case_evidence','case_activity','case_letters','case_payments','organization_invites'
  ] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists %I on public.%I', t || '_platform_admin_read', t);
      execute format(
        'create policy %I on public.%I for select to authenticated using (public.is_platform_admin())',
        t || '_platform_admin_read', t);
    end if;
  end loop;
end $$;

-- ============================================================
-- 3. Website analytics events (landing page views, download clicks)
-- ============================================================
create table if not exists public.site_events (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('page_view','download_android','download_ios','signup_click','login_click')),
  path       text check (path is null or char_length(path) <= 200),
  referrer   text check (referrer is null or char_length(referrer) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists site_events_created_idx on public.site_events (created_at desc);
create index if not exists site_events_kind_idx on public.site_events (kind, created_at desc);
alter table public.site_events enable row level security;

drop policy if exists "site_events_insert" on public.site_events;
create policy "site_events_insert" on public.site_events
  for insert to anon, authenticated with check (true);

drop policy if exists "site_events_admin_read" on public.site_events;
create policy "site_events_admin_read" on public.site_events
  for select to authenticated using (public.is_platform_admin());

grant insert on public.site_events to anon, authenticated;
grant usage, select on sequence public.site_events_id_seq to anon, authenticated;

-- ============================================================
-- 4. Admin RPCs (security definer, admin only)
-- ============================================================
create or replace function public.admin_users()
returns table (
  user_id uuid, email text, full_name text, created_at timestamptz, last_sign_in_at timestamptz,
  email_confirmed boolean, organizations text, case_count bigint
)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_platform_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return query
    select u.id, u.email::text, p.full_name, u.created_at, u.last_sign_in_at,
           (u.email_confirmed_at is not null),
           coalesce((select string_agg(o.name || ' (' || m.role || ')', ', ' order by o.name)
                       from public.organization_members m join public.organizations o on o.id = m.organization_id
                      where m.user_id = u.id), ''),
           (select count(*) from public.cases c where c.created_by = u.id)
      from auth.users u left join public.profiles p on p.id = u.id
     order by u.created_at desc;
end $$;

create or replace function public.admin_organizations()
returns table (
  organization_id uuid, name text, country text, base_currency text, created_at timestamptz,
  members bigint, cases bigint, claimed numeric, recovered numeric, last_case_at timestamptz
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return query
    select o.id, o.name, o.country, o.base_currency, o.created_at,
           (select count(*) from public.organization_members m where m.organization_id = o.id),
           (select count(*) from public.cases c where c.organization_id = o.id),
           coalesce((select sum(c.claimed_amount) from public.cases c where c.organization_id = o.id and c.currency = o.base_currency), 0),
           coalesce((select sum(c.recovered_amount) from public.cases c where c.organization_id = o.id and c.currency = o.base_currency), 0),
           (select max(c.created_at) from public.cases c where c.organization_id = o.id)
      from public.organizations o
     order by o.created_at desc;
end $$;

-- One call for the whole analytics screen. Money is grouped by currency, never mixed.
create or replace function public.admin_overview()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare r jsonb;
begin
  if not public.is_platform_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  select jsonb_build_object(
    'users',           (select count(*) from auth.users),
    'users_7d',        (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'users_30d',       (select count(*) from auth.users where created_at > now() - interval '30 days'),
    'active_30d',      (select count(*) from auth.users where last_sign_in_at > now() - interval '30 days'),
    'organizations',   (select count(*) from public.organizations),
    'cases',           (select count(*) from public.cases),
    'cases_30d',       (select count(*) from public.cases where created_at > now() - interval '30 days'),
    'open_cases',      (select count(*) from public.cases where status not in ('recovered','rejected','closed')),
    'evidence_files',  (select count(*) from public.case_evidence),
    'letters',         (select count(*) from public.case_letters),
    'payments',        (select count(*) from public.case_payments),
    'money', coalesce((select jsonb_agg(jsonb_build_object('currency', currency, 'claimed', claimed, 'recovered', recovered) order by currency)
                         from (select currency, coalesce(sum(claimed_amount),0) claimed, coalesce(sum(recovered_amount),0) recovered
                                 from public.cases group by currency) m), '[]'::jsonb),
    'by_status', coalesce((select jsonb_object_agg(status, n) from (select status, count(*) n from public.cases group by status) s), '{}'::jsonb),
    'by_regime', coalesce((select jsonb_object_agg(convention, n) from (select convention, count(*) n from public.cases group by convention) s), '{}'::jsonb),
    'by_type',   coalesce((select jsonb_object_agg(claim_type, n) from (select claim_type, count(*) n from public.cases group by claim_type) s), '{}'::jsonb),
    'signups_weekly', coalesce((select jsonb_agg(jsonb_build_object('week', to_char(w, 'YYYY-MM-DD'),
                         'n', (select count(*) from auth.users u where u.created_at >= w and u.created_at < w + interval '7 days')) order by w)
                         from generate_series(date_trunc('week', now()) - interval '11 weeks', date_trunc('week', now()), interval '7 days') w), '[]'::jsonb),
    'cases_weekly', coalesce((select jsonb_agg(jsonb_build_object('week', to_char(w, 'YYYY-MM-DD'),
                         'n', (select count(*) from public.cases c where c.created_at >= w and c.created_at < w + interval '7 days')) order by w)
                         from generate_series(date_trunc('week', now()) - interval '11 weeks', date_trunc('week', now()), interval '7 days') w), '[]'::jsonb),
    'site_30d', jsonb_build_object(
        'page_view',        (select count(*) from public.site_events where kind = 'page_view' and created_at > now() - interval '30 days'),
        'download_android', (select count(*) from public.site_events where kind = 'download_android' and created_at > now() - interval '30 days'),
        'download_ios',     (select count(*) from public.site_events where kind = 'download_ios' and created_at > now() - interval '30 days'),
        'signup_click',     (select count(*) from public.site_events where kind = 'signup_click' and created_at > now() - interval '30 days')),
    'site_daily', coalesce((select jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'),
                         'views', (select count(*) from public.site_events e where e.kind = 'page_view' and e.created_at >= d and e.created_at < d + interval '1 day'),
                         'downloads', (select count(*) from public.site_events e where e.kind in ('download_android','download_ios') and e.created_at >= d and e.created_at < d + interval '1 day')) order by d)
                         from generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d), '[]'::jsonb)
  ) into r;
  return r;
end $$;

revoke all on function public.admin_users(), public.admin_organizations(), public.admin_overview() from public, anon;
grant execute on function public.admin_users(), public.admin_organizations(), public.admin_overview() to authenticated;

-- ============================================================
-- 5. Make yourself the first platform admin (run ONCE, with your own email):
--
--   insert into public.platform_admins (user_id)
--   select id from auth.users where email = 'itsme.shaharyar@gmail.com'
--   on conflict do nothing;
-- ============================================================
