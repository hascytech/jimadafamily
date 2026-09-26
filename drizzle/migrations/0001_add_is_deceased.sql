ALTER TABLE public.members ADD COLUMN is_deceased boolean NOT NULL DEFAULT false;
UPDATE public.members SET is_deceased = true WHERE death_date IS NOT NULL AND death_date <> '';