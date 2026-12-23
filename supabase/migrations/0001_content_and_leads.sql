-- 0001_content_and_leads.sql
-- Foundational schema for Guardian Enterprises admin / content system.
-- Safe to re-run (idempotent).

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- CONTENT: key/value store mirroring the frontend content
-- override system (saveContent/useContent). Website reads it,
-- admin writes it.
-- ============================================================
create table if not exists public.content (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists content_set_updated_at on public.content;
create trigger content_set_updated_at
  before update on public.content
  for each row execute function public.set_updated_at();

alter table public.content enable row level security;

-- Everyone (site visitors) can read content.
drop policy if exists "content_read_all" on public.content;
create policy "content_read_all" on public.content
  for select to anon, authenticated using (true);

-- Only logged-in admins can write content.
drop policy if exists "content_write_auth" on public.content;
create policy "content_write_auth" on public.content
  for all to authenticated using (true) with check (true);

-- ============================================================
-- LEADS: form submissions from the website.
-- ============================================================
create table if not exists public.leads (
  id           uuid primary key default gen_random_uuid(),
  name         text,
  mobile       text,
  source       text,
  source_label text,
  item_id      text,
  item_name    text,
  page         text,
  created_at   timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);

alter table public.leads enable row level security;

-- Anyone can submit a lead (public form on the website).
drop policy if exists "leads_insert_anon" on public.leads;
create policy "leads_insert_anon" on public.leads
  for insert to anon, authenticated with check (true);

-- Only logged-in admins can read / manage leads.
drop policy if exists "leads_read_auth" on public.leads;
create policy "leads_read_auth" on public.leads
  for select to authenticated using (true);

drop policy if exists "leads_delete_auth" on public.leads;
create policy "leads_delete_auth" on public.leads
  for delete to authenticated using (true);
