-- Lets listed admins, and nobody else, read officer_records.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "admins read records" on public.officer_records;
create policy "admins read records" on public.officer_records
  for select to authenticated using (public.is_admin());

-- To add an admin: create the user in Authentication > Users, then run
-- insert into public.admin_users select id from auth.users where email = 'name@example.com';
