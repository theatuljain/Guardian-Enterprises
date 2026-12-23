-- 0002_admin_auth.sql
-- Flexible-username admin login on top of Supabase Auth.
-- The owner can log in with a username (mobile / email / anything) OR their email.
-- Forgot-password emails go to the account's email (auth.users.email).

create table if not exists public.admin_profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  username   text unique not null,
  created_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;

-- Logged-in admins can read admin profiles (e.g. to show / change their username).
drop policy if exists "admin_profiles_read_auth" on public.admin_profiles;
create policy "admin_profiles_read_auth" on public.admin_profiles
  for select to authenticated using (true);

-- Resolve a login value (username OR email) to the account email, for the login page.
-- SECURITY DEFINER so it can read auth.users regardless of RLS; returns only the email.
create or replace function public.email_for_login(login text)
returns text
language sql
security definer
set search_path = public, auth
as $$
  select u.email
  from auth.users u
  where lower(u.email) = lower(login)
     or u.id = (select p.user_id from public.admin_profiles p where p.username = login)
  limit 1;
$$;

revoke all on function public.email_for_login(text) from public;
grant execute on function public.email_for_login(text) to anon, authenticated;
