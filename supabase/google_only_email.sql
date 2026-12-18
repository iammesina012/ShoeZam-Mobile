-- ShoeZam: tells the Forgot Password screen if an email belongs to a Google-only account
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
--
-- A Google-only account has no password, so a reset link would turn it into an account
-- that also has a password. Instead the Forgot Password screen shows a message that asks
-- the person to use "Continue with Google".
--
-- The function answers true or false for one email and returns nothing else. It reads the
-- private auth tables, so it runs with the owner's rights (security definer) and uses an
-- empty search_path. The person is not signed in on that screen, so anon may call it.
--
-- Trade-off: this reveals that an email belongs to a Google-only account. Other emails,
-- registered or not, still get the same "If an account exists..." message.

create or replace function public.is_google_only_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where lower(u.email) = lower(trim(p_email))
      and exists (
        select 1 from auth.identities i
        where i.user_id = u.id and i.provider = 'google'
      )
      and not exists (
        select 1 from auth.identities i
        where i.user_id = u.id and i.provider = 'email'
      )
  );
$$;

revoke all on function public.is_google_only_email(text) from public;
grant execute on function public.is_google_only_email(text) to anon, authenticated;
