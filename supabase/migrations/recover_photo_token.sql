-- Recovered slips must show the officer's passport, including for records submitted before slip_photo existed.
-- The original passport file sits in the private "officer-documents" bucket. After a successful match, recover_slip hands back a
-- short-lived, unguessable token; the recover-photo Edge Function trades it for a 60-second signed link to that one file.
create table if not exists public.recover_photo_tokens (
  token uuid primary key default gen_random_uuid(),
  path text not null,
  expires_at timestamptz not null default now() + interval '3 minutes'
);
alter table public.recover_photo_tokens enable row level security;
revoke all on public.recover_photo_tokens from anon, authenticated;

create or replace function public.recover_slip(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_surname text := public.norm_key(p->>'surname');
  v_nin text := nullif(btrim(coalesce(p->>'nin','')), '');
  v_staff text := public.norm_key(p->>'staffId');
  v_phone text := public.norm_phone(p->>'phone');
  v_ip text := '';
  v_hdr text;
  v_path text;
  v_token uuid;
  r public.officer_records%rowtype;
begin
  begin
    v_hdr := current_setting('request.headers', true);
    if v_hdr is not null and v_hdr <> '' then
      v_ip := btrim(split_part(coalesce((v_hdr::json)->>'x-forwarded-for', ''), ',', 1));
    end if;
  exception when others then v_ip := '';
  end;

  delete from public.recover_attempts where at < now() - interval '1 day';
  delete from public.recover_photo_tokens where expires_at < now();

  if v_surname is null then return jsonb_build_object('error', 'invalid'); end if;
  if v_nin is not null and v_nin !~ '^\d{11}$' then return jsonb_build_object('error', 'invalid'); end if;
  if v_nin is null and (v_staff is null or v_phone is null) then return jsonb_build_object('error', 'invalid'); end if;

  if (v_ip <> '' and (select count(*) from public.recover_attempts a where a.ip = v_ip and a.at > now() - interval '15 minutes') >= 8)
     or (select count(*) from public.recover_attempts a where a.surname_key = v_surname and a.at > now() - interval '1 hour') >= 20 then
    return jsonb_build_object('error', 'too_many');
  end if;

  if v_nin is not null then
    select * into r from public.officer_records o
     where o.nin = v_nin and public.norm_key(o.surname) = v_surname limit 1;
  else
    select * into r from public.officer_records o
     where public.norm_key(o.staff_id) = v_staff and public.norm_phone(o.phone) = v_phone
       and public.norm_key(o.surname) = v_surname limit 1;
  end if;

  if not found then
    insert into public.recover_attempts (ip, surname_key) values (nullif(v_ip, ''), v_surname);
    return jsonb_build_object('error', 'not_found');
  end if;

  /* No saved thumbnail (record submitted before slip_photo existed): find the uploaded passport image and issue a short-lived token for it. */
  if r.slip_photo is null then
    select t.d->>'path' into v_path
      from jsonb_array_elements(r.documents) t(d)
     where t.d->>'type' = 'passport' and coalesce(t.d->>'mimeType', '') ilike 'image/%' and coalesce(t.d->>'path', '') <> ''
     limit 1;
    if v_path is not null then
      insert into public.recover_photo_tokens (path) values (v_path) returning token into v_token;
    end if;
  end if;

  return jsonb_build_object(
    'ref', r.ref,
    'at', r.submitted_at,
    'name', concat_ws(' ', r.surname, r.first_name, r.second_name),
    'staffId', r.staff_id,
    'fileNo', r.file_no,
    'designation', r.designation,
    'mda', r.mda,
    'gradeLevel', r.grade_level,
    'photo', coalesce(r.slip_photo, ''),
    'photoToken', v_token,
    'id', case when r.slip_photo is null then r.id end,
    'docs', (select coalesce(jsonb_agg(jsonb_build_object('section', t.d->>'section', 'category', t.d->>'documentName', 'file', t.d->>'fileName') order by t.ord), '[]'::jsonb)
             from jsonb_array_elements(r.documents) with ordinality as t(d, ord))
  );
end
$function$;
