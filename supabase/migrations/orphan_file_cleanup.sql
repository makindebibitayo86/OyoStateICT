-- Removes uploaded files that no submitted record points to, once they are more than 1 hour old.
-- Files are uploaded in the background while the officer fills the form, so officers who never submit leave files behind.
-- The Edge Function cleanup-orphan-files does the deleting (through the Storage API, so the files are really removed, not just their rows).

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Lists files in the bucket that are older than p_older and not named in any record's documents. Only the service role can run it.
create or replace function public.orphan_files(p_older interval default interval '1 hour')
returns table(name text)
language sql security definer set search_path = public, storage as $$
  select o.name
  from storage.objects o
  where o.bucket_id = 'officer-documents'
    and o.created_at < now() - p_older
    and not exists (
      select 1 from public.officer_records r
      where r.documents @> jsonb_build_array(jsonb_build_object('path', o.name))
    )
  order by o.created_at
  limit 200;
$$;
revoke all on function public.orphan_files(interval) from public, anon, authenticated;
grant execute on function public.orphan_files(interval) to service_role;

-- Every 10 minutes.
select cron.unschedule('cleanup-orphan-files') where exists (select 1 from cron.job where jobname = 'cleanup-orphan-files');
select cron.schedule('cleanup-orphan-files', '*/10 * * * *', $job$
  select net.http_post(
    url := 'https://onpfkbyiggcruwzxmeqq.supabase.co/functions/v1/cleanup-orphan-files',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{}'::jsonb
  );
$job$);
