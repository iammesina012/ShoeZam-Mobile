-- ShoeZam: "registered" flag on profiles
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
--
-- Why: signing in with Google creates a Supabase user straight away, even for
-- someone who has never registered in ShoeZam. This flag tells the two apart:
--   registered = true   -> the person registered (email form, or Google from the Register screen)
--   registered = false  -> a Google user who only pressed "Continue with Google" on Login
-- The Login screen signs the second kind out with "No account found, please register first".
-- This is a rule for the experience, not a security wall: users can change their own
-- profile row, so it must never be used to protect anything sensitive.

-- 1. The column. Everyone who exists right now already has an account, so they are
--    all marked as registered, and only once: the check below makes sure running this
--    file again never marks a new, unregistered Google user as registered.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'registered'
  ) then
    alter table public.profiles add column registered boolean not null default false;
    update public.profiles set registered = true;
  end if;
end;
$$;

-- 2. New users: email sign-ups come from the Register form, so they start as registered.
--    Any other provider (Google) starts as not registered, until the Register screen
--    marks them.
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
