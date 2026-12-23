-- 0004_admin_profiles_update.sql
-- Allow a signed-in admin to change their own username.

drop policy if exists "admin_profiles_update_own" on public.admin_profiles;
create policy "admin_profiles_update_own" on public.admin_profiles
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant update on public.admin_profiles to authenticated;
