-- ShoeZam: profiles table
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).

-- 1. The table: one row per user, with the user's full name.
--    "id" is the same id as the user in Supabase Auth, and the row is deleted
--    automatically if that user is deleted.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  -- false for a Google user who has not registered yet (see registered.sql).
  registered boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Row-level security: every row can only be seen and changed by its own user.
--    Without this, anyone with the app's public key could read everyone's profile.
alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Permissions: this project does not hand them out automatically. Without these
-- lines every request fails with "permission denied". Only signed-in users get
-- access, and the row-level security rules above still limit them to their own rows.
revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;

-- 3. A profile row is created automatically whenever someone signs up
--    (by email or with Google). The name comes from the sign-up form
--    ("full_name") or from Google ("name").
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, registered)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      ''
    ),
    coalesce(new.raw_app_meta_data ->> 'provider', '') = 'email'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Give a profile row to the users who signed up before this table existed.
insert into public.profiles (id, full_name, registered)
select
  id,
  coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name', ''),
  true
from auth.users
on conflict (id) do nothing;
