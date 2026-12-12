-- Residential address is switched off on the form, so the database must not require it. Applied to the live database 2026-12-12.
-- The column and the addresses already stored are kept.
alter table public.officer_records alter column address drop not null;

do $do$
declare
  def text := pg_get_functiondef('public.submit_record_core(jsonb)'::regprocedure);
  old text := '''phone'',''address'',';
begin
  if position(old in def) = 0 then
    raise exception 'submit_record_core: expected required-field list not found';
  end if;
  execute replace(def, old, '''phone'',');
end
$do$;
