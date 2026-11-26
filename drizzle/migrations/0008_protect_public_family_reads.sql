CREATE OR REPLACE FUNCTION public.get_public_members()
RETURNS TABLE (
  id uuid,
  full_name text,
  nickname text,
  gender text,
  father_id uuid,
  birth_date text,
  death_date text,
  is_deceased boolean,
  sort_order integer,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT m.id, m.full_name, m.nickname, m.gender, m.father_id,
         m.birth_date, m.death_date, m.is_deceased, m.sort_order, m.created_at
  FROM public.members AS m
  ORDER BY m.sort_order, m.created_at;
$$;
REVOKE ALL ON FUNCTION public.get_public_members() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_members() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_public_gallery()
RETURNS TABLE (
  id uuid,
  path text,
  caption text,
  sort_order integer,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT g.id, g.path, g.caption, g.sort_order, g.created_at
  FROM public.gallery_images AS g
  ORDER BY g.sort_order, g.created_at;
$$;
REVOKE ALL ON FUNCTION public.get_public_gallery() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_gallery() TO anon, authenticated;

DROP POLICY IF EXISTS "public read" ON public.members;
CREATE POLICY "admin read" ON public.members
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
REVOKE SELECT ON TABLE public.members FROM anon, PUBLIC;

DROP POLICY IF EXISTS "gallery public read" ON public.gallery_images;
CREATE POLICY "gallery admin read" ON public.gallery_images
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
REVOKE SELECT ON TABLE public.gallery_images FROM anon, PUBLIC;

DROP POLICY IF EXISTS "gallery files public read" ON storage.objects;