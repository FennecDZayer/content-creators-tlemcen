-- Link applications to verified Supabase Auth email addresses for member access.
alter table public.submissions
  add column if not exists member_email text;

update public.submissions
set member_email = lower(btrim(contact_info))
where member_email is null
  and contact_info ~* '^[[:space:]]*[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+[[:space:]]*$';

drop policy if exists "submissions_member_read_own" on public.submissions;
create policy "submissions_member_read_own"
  on public.submissions for select to authenticated
  using (
    lower(member_email) = lower((select auth.jwt() ->> 'email'))
    and request_type in ('join_club', 'national_network')
  );
