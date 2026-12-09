# Supabase setup

Run `supabase/migrations/20261209_app_schema_rls.sql` once in the Supabase SQL Editor.

## Tables

- `submissions`: public inserts, public approved national-network reads, admin reads/updates/deletes.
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

## Recommended auth settings

- Enable Email OTP/Magic Links.
- Add the application origin and `https://<domain>/gate-tlc-2026` to Supabase Redirect URLs.
- Keep the public anon/publishable key in `.env.local`.
- Never expose a service-role key to browser code.
