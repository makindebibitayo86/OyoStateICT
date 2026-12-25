-- Admin activity log. Admins can read it and add to it through log_admin_action only; rows cannot be changed or deleted.
create table public.admin_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  admin_id uuid not null,
  admin_email text not null,
  admin_name text,
  action text not null check (action in ('sign_in','sign_out','view_record','view_document','print_record','print_register','export_list','update_own_profile')),
  officer_ref text,
  officer_name text,
  detail text
);
alter table public.admin_log enable row level security;
revoke all on public.admin_log from anon, authenticated, service_role;
grant select on public.admin_log to authenticated;
create policy "admins read log" on public.admin_log for select to authenticated using (public.is_admin());

-- Who and when come from the signed-in session and the server clock, never from the page.
create function public.log_admin_action(p_action text, p_officer_ref text default null, p_detail text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  insert into public.admin_log (admin_id, admin_email, admin_name, action, officer_ref, officer_name, detail)
  select u.id, coalesce(u.email, ''), left(u.raw_user_meta_data->>'full_name', 120), p_action, left(p_officer_ref, 60),
         (select concat_ws(' ', r.surname, r.second_name, r.first_name) from public.officer_records r where r.ref::text = p_officer_ref limit 1),
         left(p_detail, 200)
  from auth.users u where u.id = auth.uid();
end $$;
revoke execute on function public.log_admin_action(text, text, text) from public, anon;
grant execute on function public.log_admin_action(text, text, text) to authenticated;

create function public.admin_log_is_permanent() returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'the admin log cannot be changed or deleted'; end $$;
create trigger admin_log_no_change before update or delete on public.admin_log
  for each row execute function public.admin_log_is_permanent();
create trigger admin_log_no_truncate before truncate on public.admin_log
  for each statement execute function public.admin_log_is_permanent();

-- admin_log_close_record: log leaving a record, with the time spent on it
alter table public.admin_log drop constraint admin_log_action_check;
alter table public.admin_log add constraint admin_log_action_check check (action in ('sign_in','sign_out','view_record','close_record','view_document','print_record','print_register','export_list','update_own_profile'));
