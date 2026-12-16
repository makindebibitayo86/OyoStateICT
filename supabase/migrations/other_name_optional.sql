-- Only the surname is compulsory among the name boxes. Run this BEFORE the matching form change goes live.
-- "Other name" is key firstName, column first_name. Old records keep their values.
alter table public.officer_records alter column first_name drop not null;

do $do$
declare
  def text := pg_get_functiondef('public.submit_record_core(jsonb)'::regprocedure);
  req_old text := '''surname'',''firstName'',';
  ins_old text := 'btrim(p->>''firstName''),';
begin
  if position(req_old in def) = 0 or position(ins_old in def) = 0 then
    raise exception 'submit_record_core: expected text not found';
  end if;
  def := replace(def, req_old, '''surname'',');
  def := replace(def, ins_old, 'nullif(btrim(p->>''firstName''),''''),');
  execute def;
end
$do$;
