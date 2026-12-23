-- 0003_grants.sql
-- PostgREST needs table-level privileges in addition to RLS policies.
-- RLS still decides which rows/actions each role may touch; these GRANTs just
-- let the request reach the table at all.

grant usage on schema public to anon, authenticated;

-- content: everyone reads, signed-in admins write
grant select on public.content to anon, authenticated;
grant insert, update, delete on public.content to authenticated;

-- leads: anyone submits, signed-in admins read / manage
grant insert on public.leads to anon, authenticated;
grant select, delete on public.leads to authenticated;

-- admin profiles: signed-in admins read
grant select on public.admin_profiles to authenticated;
