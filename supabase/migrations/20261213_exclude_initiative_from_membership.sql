drop policy if exists "submissions_member_read_own" on public.submissions;
create policy "submissions_member_read_own"
  on public.submissions
  for select
  to authenticated
  using (
    lower(member_email) = lower((select auth.jwt() ->> 'email'))
    and request_type not in ('production_service', 'initiative')
  );

create or replace function public.is_approved_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.submissions
    where lower(member_email) = lower((select auth.jwt() ->> 'email'))
      and status = 'approved'
      and request_type not in ('production_service', 'initiative')
  );
$$;
