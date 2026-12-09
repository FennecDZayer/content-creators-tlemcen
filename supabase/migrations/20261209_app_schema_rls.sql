-- Club of Content Creators - Tlemcen
-- Idempotent schema and least-privilege RLS migration

create extension if not exists pgcrypto;

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  wilaya text,
  specialty text,
  contact_info text,
  portfolio_url text,
  notes text,
  request_type text,
  status text,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  creator_name text,
  media_url text,
  thumbnail_url text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.news_workshops (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text,
  event_date date,
  date date,
  published_at timestamptz,
  summary text,
  description text,
  image_url text,
  category text,
  created_at timestamptz not null default now()
);

create table if not exists public.site_stats (
  id smallint primary key,
  members_count integer not null default 45,
  wilayas_count integer not null default 18,
  projects_count integer not null default 32,
  workshops_count integer not null default 14,
  members integer,
  wilayas integer,
  projects integer,
  workshops integer,
  updated_at timestamptz not null default now()
);

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.submissions add column if not exists full_name text;
alter table public.submissions add column if not exists wilaya text;
alter table public.submissions add column if not exists specialty text;
alter table public.submissions add column if not exists contact_info text;
alter table public.submissions add column if not exists portfolio_url text;
alter table public.submissions add column if not exists notes text;
alter table public.submissions add column if not exists request_type text;
alter table public.submissions add column if not exists status text;
alter table public.submissions add column if not exists created_at timestamptz not null default now();

alter table public.projects add column if not exists title text;
alter table public.projects add column if not exists category text;
alter table public.projects add column if not exists creator_name text;
alter table public.projects add column if not exists media_url text;
alter table public.projects add column if not exists thumbnail_url text;
alter table public.projects add column if not exists description text;
alter table public.projects add column if not exists created_at timestamptz not null default now();

alter table public.news_workshops add column if not exists title text;
alter table public.news_workshops add column if not exists type text;
alter table public.news_workshops add column if not exists event_date date;
alter table public.news_workshops add column if not exists date date;
alter table public.news_workshops add column if not exists published_at timestamptz;
alter table public.news_workshops add column if not exists summary text;
alter table public.news_workshops add column if not exists description text;
alter table public.news_workshops add column if not exists image_url text;
alter table public.news_workshops add column if not exists category text;
alter table public.news_workshops add column if not exists created_at timestamptz not null default now();

alter table public.site_stats add column if not exists members_count integer;
alter table public.site_stats add column if not exists wilayas_count integer;
alter table public.site_stats add column if not exists projects_count integer;
alter table public.site_stats add column if not exists workshops_count integer;
alter table public.site_stats add column if not exists updated_at timestamptz not null default now();

insert into public.site_stats (id) values (1)
  on conflict (id) do nothing;

create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_admins
    where user_id = auth.uid()
  );
$$;

alter table public.submissions enable row level security;
alter table public.projects enable row level security;
alter table public.news_workshops enable row level security;
alter table public.site_stats enable row level security;
alter table public.app_admins enable row level security;

-- submissions
create policy "submissions_public_approved_network_read"
  on public.submissions for select to anon
  using (status = 'approved' and request_type = 'national_network');

create policy "submissions_public_insert_pending"
  on public.submissions for insert to anon, authenticated
  with check (
    status = 'pending'
    and request_type in ('join_club', 'national_network', 'production_service', 'initiative')
  );

create policy "submissions_admin_all_select"
  on public.submissions for select to authenticated
  using (public.is_app_admin());

create policy "submissions_admin_update"
  on public.submissions for update to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

create policy "submissions_admin_delete"
  on public.submissions for delete to authenticated
  using (public.is_app_admin());

-- projects
create policy "projects_public_read"
  on public.projects for select to anon, authenticated
  using (true);

create policy "projects_admin_insert"
  on public.projects for insert to authenticated
  with check (public.is_app_admin());

create policy "projects_admin_update"
  on public.projects for update to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

create policy "projects_admin_delete"
  on public.projects for delete to authenticated
  using (public.is_app_admin());

-- news_workshops
create policy "news_public_read"
  on public.news_workshops for select to anon, authenticated
  using (true);

create policy "news_admin_insert"
  on public.news_workshops for insert to authenticated
  with check (public.is_app_admin());

create policy "news_admin_update"
  on public.news_workshops for update to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

create policy "news_admin_delete"
  on public.news_workshops for delete to authenticated
  using (public.is_app_admin());

-- site_stats
create policy "site_stats_public_read"
  on public.site_stats for select to anon, authenticated
  using (id = 1);

create policy "site_stats_admin_update"
  on public.site_stats for update to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin() and id = 1);

create policy "site_stats_admin_insert"
  on public.site_stats for insert to authenticated
  with check (public.is_app_admin() and id = 1);

-- app_admins: only admins can read/manage their own admin mapping.
create policy "app_admins_admin_read"
  on public.app_admins for select to authenticated
  using (public.is_app_admin());

create policy "app_admins_admin_insert"
  on public.app_admins for insert to authenticated
  with check (public.is_app_admin());

create policy "app_admins_admin_delete"
  on public.app_admins for delete to authenticated
  using (public.is_app_admin());
