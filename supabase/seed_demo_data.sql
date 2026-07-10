-- =============================================================================
-- DEMO DATA — paste into Supabase Dashboard → SQL → Run
-- Creates tables if missing, then inserts sample colleges + scholarships.
-- Safe to run multiple times (ON CONFLICT updates).
-- =============================================================================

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

alter table public.profiles
  add column if not exists user_data jsonb not null default '{}'::jsonb;

alter table public.profiles
  add column if not exists saved_clg jsonb not null default '[]'::jsonb;

alter table public.colleges enable row level security;
alter table public.scholarships enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "colleges_select_public" on public.colleges;
create policy "colleges_select_public" on public.colleges for select using (true);

drop policy if exists "scholarships_select_public" on public.scholarships;
create policy "scholarships_select_public" on public.scholarships for select using (true);

drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public" on public.profiles for select using (true);

drop policy if exists "profiles_insert_public" on public.profiles;
create policy "profiles_insert_public" on public.profiles for insert with check (true);

drop policy if exists "profiles_update_public" on public.profiles;
create policy "profiles_update_public" on public.profiles for update using (true);

grant usage on schema public to anon, authenticated;
grant select on public.colleges, public.scholarships to anon, authenticated;
grant select, insert, update on public.profiles to anon, authenticated;

-- Sample colleges
insert into public.colleges (id, payload) values
('iit-bombay', $c${"id":"iit-bombay","name":"Indian Institute of Technology Bombay","city":"Mumbai","state":"Maharashtra","type":"Public","rating":4.8,"ranking":3,"established":1958,"feesPerYear":200000,"courses":["B.Tech","M.Tech","Dual Degree"],"tags":["IIT","Engineering","Research"],"about":"Premier engineering institute in Powai, Mumbai.","placement":{"avgPackage":22,"highestPackage":2,"placementRate":95,"topRecruiters":["Google","Microsoft","Goldman Sachs"]},"contact":{"address":"Powai, Mumbai","phone":"","email":"","website":"https://www.iitb.ac.in"},"accent":"primary"}$c$::jsonb),
('nit-trichy', $c${"id":"nit-trichy","name":"National Institute of Technology Tiruchirappalli","city":"Tiruchirappalli","state":"Tamil Nadu","type":"Public","rating":4.5,"ranking":12,"established":1964,"feesPerYear":150000,"courses":["B.Tech","M.Tech","M.Sc"],"tags":["NIT","Engineering"],"about":"Highly ranked NIT known for strong placements.","placement":{"avgPackage":12,"highestPackage":45,"placementRate":92,"topRecruiters":["Amazon","Oracle","L&T"]},"contact":{"address":"Tiruchirappalli","phone":"","email":"","website":"https://www.nitt.edu"},"accent":"coral"}$c$::jsonb),
('bits-pilani', $c${"id":"bits-pilani","name":"Birla Institute of Technology and Science Pilani","city":"Pilani","state":"Rajasthan","type":"Private","rating":4.6,"ranking":18,"established":1964,"feesPerYear":450000,"courses":["B.E.","M.E.","M.Sc"],"tags":["BITS","Private","Engineering"],"about":"Private deemed university with campuses across India.","placement":{"avgPackage":18,"highestPackage":120,"placementRate":90,"topRecruiters":["Microsoft","Adobe","McKinsey"]},"contact":{"address":"Pilani","phone":"","email":"","website":"https://www.bits-pilani.ac.in"},"accent":"mint"}$c$::jsonb),
('du-north', $c${"id":"du-north","name":"University of Delhi (North Campus)","city":"Delhi","state":"Delhi","type":"Public","rating":4.2,"ranking":14,"established":1922,"feesPerYear":25000,"courses":["B.A.","B.Sc","Law"],"tags":["University","Arts","Sciences"],"about":"Central university with strong humanities and sciences.","placement":{"avgPackage":8,"highestPackage":45,"placementRate":78,"topRecruiters":["Deloitte","EY","Teach For India"]},"contact":{"address":"North Campus, Delhi","phone":"","email":"","website":"https://www.du.ac.in"},"accent":"amber"}$c$::jsonb)
on conflict (id) do update set payload = excluded.payload, updated_at = now();

-- Sample scholarships (same set as app defaults)
insert into public.scholarships (id, payload) values
('inspire', $s${"id":"inspire","title":"INSPIRE Scholarship","provider":"Govt. of India (DST)","amount":"₹80,000 / year","level":"UG","category":"Merit","deadline":"31 Dec 2025","eligibility":"Top 1% in 12th boards opting for natural sciences."}$s$::jsonb),
('kvpy', $s${"id":"kvpy","title":"KVPY Fellowship","provider":"IISc / DST","amount":"₹5,000 – ₹7,000 / month","level":"UG","category":"Merit","deadline":"15 Sep 2025","eligibility":"Students passionate about pure science research."}$s$::jsonb),
('post-matric', $s${"id":"post-matric","title":"Post-Matric Scholarship","provider":"Ministry of Social Justice","amount":"Tuition + ₹1,200/mo","level":"Both","category":"Need","deadline":"Rolling","eligibility":"SC/ST/OBC students from low-income families."}$s$::jsonb),
('pragati', $s${"id":"pragati","title":"AICTE Pragati Scholarship","provider":"AICTE","amount":"₹50,000 / year","level":"UG","category":"Women","deadline":"30 Oct 2025","eligibility":"Girl students in technical education."}$s$::jsonb),
('maulana', $s${"id":"maulana","title":"Maulana Azad Fellowship","provider":"UGC","amount":"₹31,000 / month","level":"PG","category":"Minority","deadline":"31 Mar 2026","eligibility":"Minority community students pursuing M.Phil/PhD."}$s$::jsonb),
('khelo', $s${"id":"khelo","title":"Khelo India Scholarship","provider":"Ministry of Sports","amount":"₹6.28 L / year","level":"Both","category":"Sports","deadline":"Annual","eligibility":"Selected athletes under Khelo India scheme."}$s$::jsonb),
('tata', $s${"id":"tata","title":"Tata Trusts Scholarship","provider":"Tata Trusts","amount":"Up to ₹2 L / year","level":"UG","category":"Need","deadline":"15 Aug 2025","eligibility":"Bright students from underprivileged backgrounds."}$s$::jsonb),
('reliance', $s${"id":"reliance","title":"Reliance Foundation Scholarship","provider":"Reliance Foundation","amount":"Up to ₹6 L total","level":"UG","category":"Merit","deadline":"20 Nov 2025","eligibility":"Top performers across UG disciplines."}$s$::jsonb)
on conflict (id) do update set payload = excluded.payload, updated_at = now();
