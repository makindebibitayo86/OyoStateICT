-- Recover page: show the name as surname, middle name, other name. NOT YET APPLIED.
do $do$
declare
  def text := pg_get_functiondef('public.recover_slip(jsonb)'::regprocedure);
  old text := 'r.surname, r.first_name, r.second_name';
begin
  if position(old in def) = 0 then
    raise exception 'recover_slip: expected name expression not found';
  end if;
  execute replace(def, old, 'r.surname, r.second_name, r.first_name');
end
$do$;
