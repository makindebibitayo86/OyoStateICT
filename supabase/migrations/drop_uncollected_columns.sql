-- Applied to the live project. Removes columns the form no longer collects.
-- Stops without changing anything if any of them holds data.
do $$
begin
  if exists (select 1 from public.officer_records where
      coalesce(nin, email, file_no, employment_type, office_address, supervisor, next_promotion, has_laptop, redeployable) is not null
      or next_promotion_date is not null or previous_postings <> '[]'::jsonb) then
    raise exception 'A column to be dropped still holds data';
  end if;
end $$;

create or replace function public.check_duplicate(p jsonb)
returns text language plpgsql security definer set search_path to 'public'
as $function$
declare v_id uuid;
begin
  begin v_id := (p->>'id')::uuid; exception when others then v_id := null; end;
  if public.norm_key(p->>'staffId') is not null and exists (select 1 from public.officer_records r where public.norm_key(r.staff_id) = public.norm_key(p->>'staffId') and r.id is distinct from v_id) then
    return 'A record for this Staff ID has already been submitted.'; end if;
  if public.norm_phone(p->>'phone') is not null and exists (select 1 from public.officer_records r where public.norm_phone(r.phone) = public.norm_phone(p->>'phone') and r.id is distinct from v_id) then
    return 'A record with this phone number has already been submitted.'; end if;
  if public.norm_email(p->>'officialEmail') is not null and exists (select 1 from public.officer_records r where public.norm_email(r.official_email) = public.norm_email(p->>'officialEmail') and r.id is distinct from v_id) then
    return 'A record with this official email address has already been submitted.'; end if;
  return null;
end $function$;

create or replace function public.recover_slip(p jsonb)
returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare
  v_surname text := public.norm_key(p->>'surname');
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

  if v_surname is null or v_staff is null or v_phone is null then return jsonb_build_object('error', 'invalid'); end if;

  if (v_ip <> '' and (select count(*) from public.recover_attempts a where a.ip = v_ip and a.at > now() - interval '15 minutes') >= 8)
     or (select count(*) from public.recover_attempts a where a.surname_key = v_surname and a.at > now() - interval '1 hour') >= 20 then
    return jsonb_build_object('error', 'too_many');
  end if;

  select * into r from public.officer_records o
   where public.norm_key(o.staff_id) = v_staff and public.norm_phone(o.phone) = v_phone
     and public.norm_key(o.surname) = v_surname limit 1;

  if not found then
    insert into public.recover_attempts (ip, surname_key) values (nullif(v_ip, ''), v_surname);
    return jsonb_build_object('error', 'not_found');
  end if;

  /* No saved thumbnail: find the uploaded passport image and issue a short-lived token for it. */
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
    'ref', r.ref, 'at', r.submitted_at,
    'name', concat_ws(' ', r.surname, r.first_name, r.second_name),
    'staffId', r.staff_id, 'designation', r.designation, 'mda', r.mda, 'gradeLevel', r.grade_level,
    'photo', coalesce(r.slip_photo, ''), 'photoToken', v_token,
    'id', case when r.slip_photo is null then r.id end,
    'docs', (select coalesce(jsonb_agg(jsonb_build_object('section', t.d->>'section', 'category', t.d->>'documentName', 'file', t.d->>'fileName') order by t.ord), '[]'::jsonb)
             from jsonb_array_elements(r.documents) with ordinality as t(d, ord))
  );
end
$function$;

create or replace function public.submit_record_core(p jsonb)
returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare
  v_id uuid;
  v_ref text;
  v_try int := 0;
  v_con text;
  k text;
  docs jsonb;
begin
  if jsonb_typeof(p) is distinct from 'object' then raise exception 'Invalid submission'; end if;
  begin v_id := (p->>'id')::uuid; exception when others then raise exception 'Invalid submission'; end;

  foreach k in array array[
    'surname','firstName','dob','gender','stateOrigin','lgaOrigin','maritalStatus','phone','address',
    'staffId','mda','designation','gradeLevel','firstApptDate','presentApptDate',
    'lastPostingMda','lastPostingPost','lastPostingDate','expectedRetirement','ictYears'
  ] loop
    if nullif(btrim(coalesce(p->>k, '')), '') is null then raise exception 'Missing required field: %', k; end if;
  end loop;

  if exists (select 1 from jsonb_each(p) e where jsonb_typeof(e.value) = 'string' and length(e.value #>> '{}') > 5000) then
    raise exception 'A field is too long';
  end if;
  if btrim(p->>'phone') !~ '^(\+?234|0)[789][01]\d{8}$' then raise exception 'Invalid phone number'; end if;

  if jsonb_typeof(coalesce(p->'academic','[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(p->'academic','[]'::jsonb)) < 1 then
    raise exception 'At least one academic qualification is required';
  end if;
  if jsonb_array_length(coalesce(p->'academic','[]'::jsonb)) > 30
     or jsonb_array_length(coalesce(p->'professional','[]'::jsonb)) > 30 then
    raise exception 'Too many entries';
  end if;

  docs := coalesce(p->'documents', '[]'::jsonb);
  if jsonb_typeof(docs) <> 'array' or jsonb_array_length(docs) > 30 then raise exception 'Invalid documents'; end if;
  if exists (select 1 from jsonb_array_elements(docs) d where coalesce(d->>'path','') not like v_id::text || '/%') then
    raise exception 'Invalid document path';
  end if;

  loop
    v_ref := 'OYSG/IT/' || (10000 + floor(random() * 90000))::int::text;
    begin
      insert into public.officer_records (
        id, ref,
        surname, first_name, second_name, dob, gender, state_origin, lga_origin, marital_status, phone, address,
        staff_id, mda, department, designation, grade_level,
        first_appt_date, confirm_date, present_appt_date,
        last_conversion, last_conversion_date, last_promotion, last_promotion_date,
        last_posting_mda, last_posting_post, last_posting_date,
        expected_retirement, official_email,
        academic_qualifications, professional_certifications,
        ict_skills, ict_years, trainings, projects, remarks,
        documents
      ) values (
        v_id, v_ref,
        btrim(p->>'surname'), btrim(p->>'firstName'), nullif(btrim(p->>'middleName'),''),
        (p->>'dob')::date, p->>'gender', p->>'stateOrigin', p->>'lgaOrigin', p->>'maritalStatus',
        btrim(p->>'phone'), btrim(p->>'address'),
        btrim(p->>'staffId'), btrim(p->>'mda'), nullif(btrim(p->>'department'),''),
        btrim(p->>'designation'), p->>'gradeLevel',
        (p->>'firstApptDate')::date, nullif(p->>'confirmDate','')::date, (p->>'presentApptDate')::date,
        nullif(btrim(p->>'lastConversion'),''), nullif(p->>'lastConversionDate','')::date,
        nullif(btrim(p->>'lastPromotion'),''), nullif(p->>'lastPromotionDate','')::date,
        btrim(p->>'lastPostingMda'), btrim(p->>'lastPostingPost'), (p->>'lastPostingDate')::date,
        (p->>'expectedRetirement')::date, nullif(btrim(p->>'officialEmail'),''),
        coalesce(p->'academic','[]'::jsonb), coalesce(p->'professional','[]'::jsonb),
        array(select jsonb_array_elements_text(coalesce(p->'skills','[]'::jsonb))),
        (p->>'ictYears')::int,
        nullif(btrim(p->>'trainings'),''), nullif(btrim(p->>'projects'),''), nullif(btrim(p->>'remarks'),''),
        docs
      );
      exit;
    exception when unique_violation then
      get stacked diagnostics v_con = constraint_name;
      if v_con = 'officer_records_ref_key' then
        v_try := v_try + 1;
        if v_try > 25 then raise exception 'Could not generate a reference number. Please try again.'; end if;
      elsif v_con = 'officer_records_pkey' then
        select ref into v_ref from public.officer_records where id = v_id;
        exit;
      elsif v_con = 'officer_records_staff_id_uq' then
        raise exception 'A record for this Staff ID has already been submitted.';
      else
        raise;
      end if;
    end;
  end loop;

  return jsonb_build_object('ref', v_ref);
end;
$function$;

alter table public.officer_records
  drop column nin, drop column email, drop column file_no, drop column employment_type,
  drop column office_address, drop column supervisor, drop column next_promotion,
  drop column next_promotion_date, drop column has_laptop, drop column redeployable,
  drop column previous_postings;
