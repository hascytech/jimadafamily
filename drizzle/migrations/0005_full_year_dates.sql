CREATE OR REPLACE FUNCTION public.validate_member()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
begin
  if new.father_id is not null and (select gender from public.members where id=new.father_id) <> 'male' then
    raise exception 'Only male members can have descendants';
  end if;
  if new.death_date is not null and new.death_date <> '' and new.death_date !~ '^(\d{2}-\d{2}-\d{4}|\d{4})$' then
    raise exception 'Death date must be dd-mm-yyyy or yyyy';
  end if;
  return new;
end $function$;

UPDATE public.members SET death_date = substr(death_date,1,6) || (CASE WHEN substr(death_date,7,2)::int > 26 THEN '19' ELSE '20' END) || substr(death_date,7,2)
WHERE death_date ~ '^\d{2}-\d{2}-\d{2}$';
UPDATE public.members SET birth_date = substr(birth_date,1,6) || (CASE WHEN substr(birth_date,7,2)::int > 26 THEN '19' ELSE '20' END) || substr(birth_date,7,2)
WHERE birth_date ~ '^\d{2}-\d{2}-\d{2}$';