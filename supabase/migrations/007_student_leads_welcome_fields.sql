-- Welcome gate fields on student_leads (first-visit form + clearer admin filters)

alter table public.student_leads
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists college_id text,
  add column if not exists college_name text,
  add column if not exists message text;

create index if not exists student_leads_source_idx on public.student_leads (source);
create index if not exists student_leads_college_id_idx on public.student_leads (college_id);

comment on column public.student_leads.city is 'Student city from welcome form or lead capture';
comment on column public.student_leads.state is 'Student state from welcome form or lead capture';
comment on column public.student_leads.college_id is 'Selected college id from directory';
comment on column public.student_leads.college_name is 'Selected college display name';
comment on column public.student_leads.message is 'Optional free-text message from welcome/contact forms';
