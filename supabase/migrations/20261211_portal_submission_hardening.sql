-- Harden portal submissions and guarantee the payload used by #portal matches the database.
alter table public.submissions
  add column if not exists member_email text;

alter table public.submissions
  drop constraint if exists submissions_member_email_format;
alter table public.submissions
  add constraint submissions_member_email_format
  check (member_email is null or member_email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$');

alter table public.submissions enable row level security;

drop policy if exists "submissions_public_insert_pending" on public.submissions;
create policy "submissions_public_insert_pending"
  on public.submissions for insert to anon, authenticated
  with check (
    status = 'pending'
    and request_type in ('join_club', 'national_network', 'production_service', 'initiative')
  );
