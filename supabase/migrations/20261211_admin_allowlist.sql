-- Authorize the TCC club admin account without weakening the app-admin allow-list.
-- Run this migration after the account has been created in Supabase Auth.
-- Matching on normalized email is converted to auth.users.id for strict UUID-based RLS checks.

insert into public.app_admins (user_id)
select u.id
from auth.users u
where lower(coalesce(u.email, '')) = 'fennecdzayzer@gmail.com'
 on conflict (user_id) do nothing;
