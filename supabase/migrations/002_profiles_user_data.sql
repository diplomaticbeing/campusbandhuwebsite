-- App-specific user payload (shortlist, compare, recents, optional extras). Clerk id remains the primary key.
alter table public.profiles
  add column if not exists user_data jsonb not null default '{}'::jsonb;

comment on column public.profiles.user_data is
  'JSON: { v, shortlist_college_ids, recent_college_ids, compare_slots, extras? }. Synced from the browser when signed in with Clerk.';
