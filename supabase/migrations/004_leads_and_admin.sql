-- Student leads + admin allowlist for CampusBandhu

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

-- Anyone can submit a lead (public form)
drop policy if exists "student_leads_insert_public" on public.student_leads;
create policy "student_leads_insert_public" on public.student_leads
  for insert with check (true);

-- Admins read/update via service role or future JWT; anon cannot read leads
drop policy if exists "student_leads_select_admin" on public.student_leads;
create policy "student_leads_select_admin" on public.student_leads
  for select using (false);

drop policy if exists "student_leads_update_admin" on public.student_leads;
create policy "student_leads_update_admin" on public.student_leads
  for update using (false);

-- College directory: allow public read (existing). Admin writes use service role server functions.
drop policy if exists "colleges_insert_admin" on public.colleges;
drop policy if exists "colleges_update_admin" on public.colleges;
drop policy if exists "colleges_delete_admin" on public.colleges;

drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self" on public.admin_users for select using (true);

grant select on public.admin_users to anon, authenticated;
grant insert on public.student_leads to anon, authenticated;
