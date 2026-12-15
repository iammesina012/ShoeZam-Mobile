-- ShoeZam: admin role on profiles
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).
--
-- Why: the admin panel needs to know who is an admin. Every profile gets a "role":
--   customer -> everyone by default
--   admin    -> only accounts you choose, set by hand in step 4 below
-- Admins sign in on the normal Login screen. The database decides what an admin may do
-- (later steps add rules like "only admins can change products").

-- 1. The column. Everyone who exists today is a customer.
alter table public.profiles add column if not exists role text not null default 'customer';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_role_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('customer', 'admin'));
  end if;
end;
$$;

-- 2. Nobody can give themselves the admin role.
--    The row-level rules already limit people to their own profile row, but they would
--    still be allowed to change every column of it, "role" included. So the permission to
--    write is narrowed to the four columns the app really writes. "role" is left out, so a
--    request that tries to set it is refused with "permission denied". Reading is not
--    changed: users can still read their own row, including their role.
revoke insert, update on public.profiles from authenticated;
grant insert (id, full_name, registered, avatar_url) on public.profiles to authenticated;
-- "id" is included because the app saves with an upsert, which also lists the id.
grant update (id, full_name, registered, avatar_url) on public.profiles to authenticated;

-- 3. is_admin(): true when the signed-in user is an admin. Later rules (products,
--    orders, images) call it. It runs with the database owner's rights so it can read the
--    role, and only signed-in users may call it.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- 4. Make your own account the first admin. This is NOT run with the rest: replace
--    YOUR-EMAIL-HERE with the email of your account and run only this statement in the
--    SQL Editor. (The SQL Editor runs as the database owner, so the rule in step 2 does
--    not block it.) Keep your email out of this file.
--
-- update public.profiles
-- set role = 'admin'
-- where id = (select id from auth.users where email = 'YOUR-EMAIL-HERE');
