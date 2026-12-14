-- ShoeZam: profile pictures
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
--
-- What it sets up:
--   1. profiles.avatar_url      the web address of the person's picture
--   2. a storage bucket "avatars"  where the picture files are kept
--   3. rules so people can only add, replace or delete the picture in their own folder
--
-- Each picture is saved as  <user id>/avatar.jpg  (a new picture replaces the old one).
-- The bucket is public: anyone with the picture's address can view it, nobody can
-- change it. These are only profile pictures and the addresses contain a random user id.

-- 1. The address of the picture, on the profile.
alter table public.profiles
  add column if not exists avatar_url text;

-- 2. The bucket. Only small images are accepted (2 MB, jpeg/png/webp).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 3. Rules: a signed-in person can only touch files inside the folder named with their own id.
drop policy if exists "Users can view their own avatar" on storage.objects;
create policy "Users can view their own avatar"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can upload their own avatar" on storage.objects;
create policy "Users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can replace their own avatar" on storage.objects;
create policy "Users can replace their own avatar"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can delete their own avatar" on storage.objects;
create policy "Users can delete their own avatar"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
