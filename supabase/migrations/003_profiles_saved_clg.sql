-- Saved college ids as a first-class column for SQL queries; mirrors user_data.shortlist_college_ids.
alter table public.profiles
  add column if not exists saved_clg jsonb not null default '[]'::jsonb;

comment on column public.profiles.saved_clg is
  'JSON array of college id strings (same as user_data.shortlist_college_ids). Updated by the app on each profile upsert.';
