-- Verification hardening for member works and published activities.
-- Run after 20261209_app_schema_rls.sql and 20261211_member_access.sql,
-- and after 20261211_works_competitions.sql.

alter table public.member_works
  alter column member_email set not null,
  alter column title set not null,
  alter column category set not null,
  alter column description set not null,
  alter column media_url set not null;

alter table public.activities_competitions
  alter column title set not null,
  alter column kind set not null,
  alter column status set not null,
  alter column is_published set default true;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_activities_competitions_updated_at on public.activities_competitions;
create trigger set_activities_competitions_updated_at
before update on public.activities_competitions
for each row execute function public.set_updated_at();

drop trigger if exists set_member_works_updated_at on public.member_works;
create trigger set_member_works_updated_at
before update on public.member_works
for each row execute function public.set_updated_at();

-- Approved members may delete or update only their own pending work.
drop policy if exists "member_works_owner_update_pending" on public.member_works;
create policy "member_works_owner_update_pending"
  on public.member_works for update to authenticated
  using (
    lower(member_email) = lower((select auth.jwt() ->> 'email'))
    and status = 'pending'
  )
  with check (
    lower(member_email) = lower((select auth.jwt() ->> 'email'))
    and status = 'pending'
    and is_featured = false
    and public.is_approved_member()
  );

-- Optional storage cleanup: owners may delete only their pending-work objects.
drop policy if exists "member_works_storage_owner_delete" on storage.objects;
create policy "member_works_storage_owner_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'member-works'
    and owner_id = (select auth.uid()::text)
    and public.is_approved_member()
  );
