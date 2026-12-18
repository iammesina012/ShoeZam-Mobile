-- ShoeZam: closes two helper functions that the app never calls
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
-- Run profiles.sql first.
--
-- Supabase's security check warned that anyone could call these through the API:
--   handle_new_user()  creates a profile when someone signs up. The database runs it by
--                      itself (a trigger), so nobody needs to call it.
--   rls_auto_enable()  a Supabase helper that turns on row-level security for new tables.
--
-- Taking away the permission to call them does not stop the database from running them.
-- Checked after applying: a new sign-up still got its profile (tested inside a transaction
-- that was rolled back).

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
