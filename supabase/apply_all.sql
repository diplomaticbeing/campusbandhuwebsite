-- =============================================================================
-- CampusBandhu / CollageQuest — apply full schema (idempotent, safe to re-run)
-- Paste into Supabase Dashboard → SQL → Run once after connecting your project.
-- Source: merges migrations 001 + 002 + 003.
-- =============================================================================

-- Run in Supabase SQL Editor (Dashboard → SQL) once, or use Supabase CLI migrations.
-- Then run seed_directory_data.sql for the full college + scholarship directory (52 + 32 rows).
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

-- Existing projects created before user_data: add column without losing rows.
alter table public.profiles
  add column if not exists user_data jsonb not null default '{}'::jsonb;

alter table public.profiles
  add column if not exists saved_clg jsonb not null default '[]'::jsonb;

comment on column public.profiles.user_data is
  'JSON: { v, shortlist_college_ids, recent_college_ids, compare_slots, extras? }. Synced from the browser when signed in with Clerk.';

comment on column public.profiles.saved_clg is
  'JSON array of college id strings (same as user_data.shortlist_college_ids). Updated by the app on each profile upsert.';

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

-- Migration 004: student leads + admin allowlist
create table if not exists public.admin_users (
  clerk_user_id text primary key,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'closed')),
  full_name text not null,
  email text not null,
  phone text,
  clerk_user_id text,
  stream text,
  course_interest text,
  study_level text,
  preferred_cities text[] not null default '{}',
  max_fees_per_year integer,
  college_type text,
  timeline text,
  notes text,
  responses jsonb not null default '{}'::jsonb,
  matched_college_ids text[] not null default '{}',
  match_score integer not null default 0,
  source text not null default 'lead_capture'
);

create index if not exists student_leads_created_at_idx on public.student_leads (created_at desc);
create index if not exists student_leads_status_idx on public.student_leads (status);
create index if not exists student_leads_email_idx on public.student_leads (email);

alter table public.admin_users enable row level security;
alter table public.student_leads enable row level security;

drop policy if exists "student_leads_insert_public" on public.student_leads;
create policy "student_leads_insert_public" on public.student_leads
  for insert with check (true);

drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self" on public.admin_users for select using (true);

grant select on public.admin_users to anon, authenticated;
grant insert on public.student_leads to anon, authenticated;

-- 007: welcome form columns on student_leads
alter table public.student_leads
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists college_id text,
  add column if not exists college_name text,
  add column if not exists message text;

create index if not exists student_leads_source_idx on public.student_leads (source);
create index if not exists student_leads_college_id_idx on public.student_leads (college_id);

-- 005: college image storage (cover + gallery)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'college-images',
  'college-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "college_images_public_read" on storage.objects;
create policy "college_images_public_read"
  on storage.objects for select
  using (bucket_id = 'college-images');

-- 006: scholarship cover image storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'scholarship-images',
  'scholarship-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "scholarship_images_public_read" on storage.objects;
create policy "scholarship_images_public_read"
  on storage.objects for select
  using (bucket_id = 'scholarship-images');
