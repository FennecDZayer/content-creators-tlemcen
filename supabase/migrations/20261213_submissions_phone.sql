alter table public.submissions add column if not exists phone text;
notify pgrst, 'reload schema';
