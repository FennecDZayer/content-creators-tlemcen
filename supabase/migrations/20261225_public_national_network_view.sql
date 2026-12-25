drop policy if exists "submissions_public_approved_network_read" on public.submissions;

create or replace view public.public_national_network
with (security_invoker = false) as
select
  id,
  full_name,
  wilaya,
  specialty,
  portfolio_url,
  created_at
from public.submissions
where status = 'approved'
  and request_type = 'national_network';

revoke all on public.public_national_network from public;
grant select on public.public_national_network to anon, authenticated;
