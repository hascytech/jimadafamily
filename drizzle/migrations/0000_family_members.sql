create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  gender text not null check (gender in ('male','female')),
  father_id uuid references public.members(id) on delete set null,
  birth_date text,
  death_date text,
  notes text,
  created_at timestamptz not null default now()
);
grant select on public.members to anon, authenticated;
grant insert, update, delete on public.members to authenticated;
grant all on public.members to service_role;
alter table public.members enable row level security;
create policy "public read" on public.members for select to anon, authenticated using (true);
create policy "admin insert" on public.members for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin update" on public.members for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.members for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.validate_member() returns trigger language plpgsql set search_path = public as $$
begin
  if new.father_id is not null and (select gender from public.members where id=new.father_id) <> 'male' then
    raise exception 'Only male members can have descendants';
  end if;
  if new.death_date is not null and new.death_date <> '' and new.death_date !~ '^(\d{2}-\d{2}-\d{2}|\d{4})$' then
    raise exception 'Death date must be dd-mm-yy or yyyy';
  end if;
  return new;
end $$;
create trigger validate_member before insert or update on public.members for each row execute function public.validate_member();