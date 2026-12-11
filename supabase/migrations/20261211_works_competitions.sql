-- Member Works, Online Competitions & Club Activities
-- Idempotent schema, indexes, helper functions, and least-privilege RLS

create extension if not exists pgcrypto;

create table if not exists public.activities_competitions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null check (kind in ('competition', 'activity')),
  theme text,
  description text,
  rules text,
  prizes text,
  status text not null default 'open' check (status in ('open', 'ongoing', 'soon', 'closed')),
  start_date date,
  end_date date,
  location_or_link text,
  cover_image_url text,
  is_published boolean not null default true,
  winner_name text,
  winner_work_title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_works (
  id uuid primary key default gen_random_uuid(),
  member_user_id uuid references auth.users(id) on delete set null,
  member_email text not null,
  creator_name text not null,
  creator_wilaya text,
  title text not null,
  category text not null,
  description text not null,
  media_url text not null,
  thumbnail_url text,
  competition_id uuid references public.activities_competitions(id) on delete set null,
  competition_title text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_featured boolean not null default false,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_activities_competitions_pub_status
  on public.activities_competitions (is_published, kind, status, created_at desc);

create index if not exists idx_member_works_status_featured
  on public.member_works (status, is_featured, created_at desc);

create index if not exists idx_member_works_email
  on public.member_works (lower(member_email), created_at desc);

create index if not exists idx_member_works_competition
  on public.member_works (competition_id);

-- Helper: verifies the signed-in user has an approved club or national-network membership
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
      and request_type in ('join_club', 'national_network')
      and status = 'approved'
  );
$$;

alter table public.activities_competitions enable row level security;
alter table public.member_works enable row level security;

-- activities_competitions policies
drop policy if exists "activities_competitions_public_read" on public.activities_competitions;
create policy "activities_competitions_public_read"
  on public.activities_competitions for select to anon, authenticated
  using (is_published = true or public.is_app_admin());

drop policy if exists "activities_competitions_admin_insert" on public.activities_competitions;
create policy "activities_competitions_admin_insert"
  on public.activities_competitions for insert to authenticated
  with check (public.is_app_admin());

drop policy if exists "activities_competitions_admin_update" on public.activities_competitions;
create policy "activities_competitions_admin_update"
  on public.activities_competitions for update to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

drop policy if exists "activities_competitions_admin_delete" on public.activities_competitions;
create policy "activities_competitions_admin_delete"
  on public.activities_competitions for delete to authenticated
  using (public.is_app_admin());

-- member_works policies
drop policy if exists "member_works_read" on public.member_works;
create policy "member_works_read"
  on public.member_works for select to anon, authenticated
  using (
    status = 'approved'
    or lower(member_email) = lower((select auth.jwt() ->> 'email'))
    or public.is_app_admin()
  );

drop policy if exists "member_works_approved_member_insert" on public.member_works;
create policy "member_works_approved_member_insert"
  on public.member_works for insert to authenticated
  with check (
    lower(member_email) = lower((select auth.jwt() ->> 'email'))
    and status = 'pending'
    and is_featured = false
    and public.is_approved_member()
  );

drop policy if exists "member_works_admin_update" on public.member_works;
create policy "member_works_admin_update"
  on public.member_works for update to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

drop policy if exists "member_works_delete" on public.member_works;
create policy "member_works_delete"
  on public.member_works for delete to authenticated
  using (
    (lower(member_email) = lower((select auth.jwt() ->> 'email')) and status = 'pending')
    or public.is_app_admin()
  );

-- Optional Storage bucket for member work thumbnails
insert into storage.buckets (id, name, public)
values ('member-works', 'member-works', true)
on conflict (id) do nothing;

drop policy if exists "member_works_storage_public_read" on storage.objects;
create policy "member_works_storage_public_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'member-works');

drop policy if exists "member_works_storage_member_upload" on storage.objects;
create policy "member_works_storage_member_upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'member-works'
    and public.is_approved_member()
  );
