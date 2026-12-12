-- Allow all non-production submission types to count as member eligibility.
-- Replaces the earlier request_type allow-list for member reads and approved-member checks.

alter table public.submissions enable row level security;

drop policy if exists "submissions_member_read_own" on public.submissions;
create policy "submissions_member_read_own"
  on public.submissions
  for select
  to authenticated
  using (
    lower(member_email) = lower((select auth.jwt() ->> 'email'))
    and request_type is distinct from 'production_service'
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
      and request_type is distinct from 'production_service'
      and status = 'approved'
  );
$$;
