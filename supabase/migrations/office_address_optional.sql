-- The form no longer asks for "Office address", but submit_record_core still required it and the column was NOT NULL,
-- so every submission failed with "Missing required field: officeAddress". Make it optional.
alter table public.officer_records alter column office_address drop not null;

create or replace function public.submit_record_core(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_id uuid;
  v_ref text;
  v_try int := 0;
  v_con text;
  k text;
  docs jsonb;
begin
  if jsonb_typeof(p) is distinct from 'object' then
    raise exception 'Invalid submission';
  end if;

  begin
    v_id := (p->>'id')::uuid;
  exception when others then
    raise exception 'Invalid submission';
  end;

  foreach k in array array[
    'surname','firstName','dob','gender','stateOrigin','lgaOrigin','maritalStatus','phone','address',
    'staffId','mda','designation','gradeLevel','employmentType','firstApptDate','presentApptDate',
    'lastPostingMda','lastPostingPost','lastPostingDate','expectedRetirement',
    'ictYears'
  ] loop
    if nullif(btrim(coalesce(p->>k, '')), '') is null then
      raise exception 'Missing required field: %', k;
    end if;
  end loop;

  if exists (
    select 1 from jsonb_each(p) e
    where jsonb_typeof(e.value) = 'string' and length(e.value #>> '{}') > 5000
  ) then
    raise exception 'A field is too long';
  end if;

  if nullif(btrim(coalesce(p->>'nin','')),'') is not null and btrim(p->>'nin') !~ '^\d{11}$' then
    raise exception 'NIN must be exactly 11 digits';
  end if;
  if btrim(p->>'phone') !~ '^(\+?234|0)[789][01]\d{8}$' then
    raise exception 'Invalid phone number';
  end if;
  if nullif(btrim(coalesce(p->>'email','')),'') is not null and btrim(p->>'email') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Invalid email address';
  end if;

  if jsonb_typeof(coalesce(p->'academic','[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(p->'academic','[]'::jsonb)) < 1 then
    raise exception 'At least one academic qualification is required';
  end if;
  if jsonb_array_length(coalesce(p->'academic','[]'::jsonb)) > 30
     or jsonb_array_length(coalesce(p->'professional','[]'::jsonb)) > 30
     or jsonb_array_length(coalesce(p->'postings','[]'::jsonb)) > 30 then
    raise exception 'Too many entries';
  end if;

  docs := coalesce(p->'documents', '[]'::jsonb);
  if jsonb_typeof(docs) <> 'array' or jsonb_array_length(docs) > 30 then
    raise exception 'Invalid documents';
  end if;
  if exists (
    select 1 from jsonb_array_elements(docs) d
    where coalesce(d->>'path','') not like v_id::text || '/%'
  ) then
    raise exception 'Invalid document path';
  end if;

  loop
    -- Short reference: OYSG/IT/ + random 5-digit number (10000-99999)
    v_ref := 'OYSG/IT/' || (10000 + floor(random() * 90000))::int::text;
    begin
      insert into public.officer_records (
        id, ref,
        surname, first_name, second_name, dob, gender, state_origin, lga_origin, marital_status, nin, phone, email, address,
        staff_id, file_no, mda, department, designation, grade_level, employment_type,
        first_appt_date, confirm_date, present_appt_date,
        last_conversion, last_conversion_date, last_promotion, last_promotion_date, next_promotion, next_promotion_date,
        last_posting_mda, last_posting_post, last_posting_date,
        expected_retirement, official_email, office_address, supervisor, previous_postings,
        academic_qualifications, professional_certifications,
        ict_skills, ict_years, has_laptop, redeployable, trainings, projects, remarks,
        documents
      ) values (
        v_id, v_ref,
        btrim(p->>'surname'), btrim(p->>'firstName'), nullif(btrim(p->>'middleName'),''),
        (p->>'dob')::date, p->>'gender', p->>'stateOrigin', p->>'lgaOrigin', p->>'maritalStatus',
        nullif(btrim(p->>'nin'),''), btrim(p->>'phone'), nullif(btrim(p->>'email'),''), btrim(p->>'address'),
        btrim(p->>'staffId'), nullif(btrim(p->>'fileNo'),''), btrim(p->>'mda'), nullif(btrim(p->>'department'),''),
        btrim(p->>'designation'), p->>'gradeLevel', p->>'employmentType',
        (p->>'firstApptDate')::date, nullif(p->>'confirmDate','')::date, (p->>'presentApptDate')::date,
        nullif(btrim(p->>'lastConversion'),''), nullif(p->>'lastConversionDate','')::date,
        nullif(btrim(p->>'lastPromotion'),''), nullif(p->>'lastPromotionDate','')::date,
        nullif(btrim(p->>'nextPromotion'),''), nullif(p->>'nextPromotionDate','')::date,
        btrim(p->>'lastPostingMda'), btrim(p->>'lastPostingPost'), (p->>'lastPostingDate')::date,
        (p->>'expectedRetirement')::date, nullif(btrim(p->>'officialEmail'),''), nullif(btrim(p->>'officeAddress'),''),
        nullif(btrim(p->>'supervisor'),''), coalesce(p->'postings','[]'::jsonb),
        coalesce(p->'academic','[]'::jsonb), coalesce(p->'professional','[]'::jsonb),
        array(select jsonb_array_elements_text(coalesce(p->'skills','[]'::jsonb))),
        (p->>'ictYears')::int, p->>'devices', p->>'willing',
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
      elsif v_con = 'officer_records_nin_uq' then
        raise exception 'A record with this NIN has already been submitted.';
      else
        raise;
      end if;
    end;
  end loop;

  return jsonb_build_object('ref', v_ref);
end;
$function$;
