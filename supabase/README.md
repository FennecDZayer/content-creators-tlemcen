# Supabase setup

## Required migration order

Run migrations in date/order sequence, including:

1. `20261209_app_schema_rls.sql`
2. `20261211_member_access.sql`
3. `20261211_works_competitions.sql`
4. `20261211_verification_hardening.sql`
5. `20261211_admin_allowlist.sql` after the `fennecdzayzer@gmail.com` user exists in Supabase Auth.
6. `20261211_portal_submission_hardening.sql` to ensure `member_email` and public pending-insert policy match the registration form.

The final migrations add stricter owner-only pending-work updates and storage deletion controls while preserving admin moderation rules.

## Tables

- `submissions`: public pending inserts, public approved national-network reads, members can read their own application by verified Auth email, and admins can read/update/delete.
- `projects`: public reads, authenticated app-admin writes.
- `news_workshops`: public reads, authenticated app-admin writes.
- `site_stats`: public read for `id = 1`, authenticated app-admin insert/update.
- `app_admins`: admin allow-list by `auth.users.id`.

## Bootstrap the first admin

1. Create or confirm the user in Supabase Auth.
2. Copy its Auth UUID.
3. Run in SQL Editor:

```sql
insert into public.app_admins (user_id)
values ('00000000-0000-0000-0000-000000000000')
on conflict (user_id) do nothing;
```

Replace the UUID with the real Auth user ID. SQL Editor execution bypasses RLS so the initial allow-list entry can be created.

## Authorize fennecdzayzer@gmail.com

Create or confirm this account in **Authentication > Users**, then run:

```sql
insert into public.app_admins (user_id)
select u.id
from auth.users u
where lower(coalesce(u.email, '')) = 'fennecdzayzer@gmail.com'
on conflict (user_id) do nothing;

select u.email, a.user_id
from auth.users u
join public.app_admins a on a.user_id = u.id
where lower(coalesce(u.email, '')) = 'fennecdzayzer@gmail.com';
```

The verification query should return the account with its Auth UUID. If it returns no rows, create the Auth user first.

## Recommended auth settings

- Enable Email OTP/Magic Links.
- Add the application origin (`https://tlemcencc.vercel.app`), `https://tlemcencc.vercel.app/gate-tlc-2026`, and `https://tlemcencc.vercel.app/forum` to Supabase Redirect URLs.
- Keep the public anon/publishable key in `.env.local`.
- Never expose a service-role key to browser code.

New member applications must include a dedicated email address for sign-in. Existing rows whose `contact_info` is exactly an email address are linked by the member-access migration.
