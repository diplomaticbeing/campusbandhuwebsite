-- Run in Supabase SQL Editor (Dashboard → SQL) once, or use Supabase CLI migrations.
-- Public read for directory tables; permissive profile writes for Clerk-only apps (tighten for production).

create table if not exists public.colleges (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.scholarships (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  clerk_user_id text primary key,
  email text,
  display_name text,
  avatar_url text,
  user_data jsonb not null default '{}'::jsonb,
  saved_clg jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.colleges enable row level security;
alter table public.scholarships enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "colleges_select_public" on public.colleges;
create policy "colleges_select_public" on public.colleges for select using (true);

drop policy if exists "scholarships_select_public" on public.scholarships;
create policy "scholarships_select_public" on public.scholarships for select using (true);

-- Profiles: open policies so the browser (anon key) can upsert rows keyed by Clerk user id.
-- Replace with Edge Functions + service role or Supabase third-party auth when you harden security.
drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public" on public.profiles for select using (true);

drop policy if exists "profiles_insert_public" on public.profiles;
create policy "profiles_insert_public" on public.profiles for insert with check (true);

drop policy if exists "profiles_update_public" on public.profiles;
create policy "profiles_update_public" on public.profiles for update using (true);

grant usage on schema public to anon, authenticated;
grant select on public.colleges, public.scholarships to anon, authenticated;
grant select, insert, update on public.profiles to anon, authenticated;
