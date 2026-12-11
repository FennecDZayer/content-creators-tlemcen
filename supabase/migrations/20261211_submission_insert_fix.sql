-- Final hardening for anonymous #portal submissions.
-- Apply this migration in Supabase SQL Editor if submissions are still blocked.

alter table public.submissions
  add column if not exists member_email text,
  add column if not exists full_name text,
  add column if not exists wilaya text,
  add column if not exists specialty text,
  add column if not exists contact_info text,
  add column if not exists portfolio_url text,
  add column if not exists notes text,
  add column if not exists request_type text,
  add column if not exists status text;

alter table public.submissions enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on table public.submissions to anon, authenticated;

drop policy if exists "submissions_public_insert_pending" on public.submissions;
create policy "submissions_public_insert_pending"
  on public.submissions
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and request_type in ('join_club', 'national_network', 'production_service', 'initiative')
  );
