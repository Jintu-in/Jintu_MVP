-- ─────────────────────────────────────────────────────────────────────────────
-- 0037 — P0 security hardening: lock down colleges TPO PII, fix anon reads on
-- public_colleges, and pin search_path on profiles_validate_timezone().
-- ─────────────────────────────────────────────────────────────────────────────

-- 0001_identity.sql granted table-level SELECT on public.colleges to
-- authenticated while storing tpo_name and tpo_phone (personal data) on the
-- same table. Revoke table-level SELECT and expose only non-PII columns via
-- column-level grants, and allow anon to select those same non-PII columns so
-- the security_invoker view public.public_colleges actually works pre-auth.
revoke select on public.colleges from authenticated;
grant select (id, name, city, state, tier) on public.colleges to anon, authenticated;

do $$ begin
  create policy "colleges are readable by anon"
    on public.colleges for select
    to anon
    using (true);
exception when duplicate_object then null; end $$;

-- Pin search_path on profiles_validate_timezone() (0012) to silence
-- function_search_path_mutable and keep trigger lookup deterministic.
create or replace function public.profiles_validate_timezone()
  returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
    raise exception 'unknown timezone: %', new.timezone using errcode = '22023';
  end if;
  return new;
end;
$$;
