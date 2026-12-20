-- ShoeZam: banners table and the banner pictures bucket
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
-- Run admin_role.sql and products.sql first: the rules below use is_admin() and the
-- products table.
--
-- The swipeable banners on Home. Everyone signed in can read them, only admins can
-- add, change or delete them.

create table if not exists public.banners (
  id text primary key default gen_random_uuid()::text,
  image_url text not null,
  -- the product a tap opens; empty if none.
  product_id text references public.products (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.banners enable row level security;

drop policy if exists "Signed-in users can read banners" on public.banners;
create policy "Signed-in users can read banners"
  on public.banners for select to authenticated using (true);
drop policy if exists "Admins can add banners" on public.banners;
create policy "Admins can add banners"
  on public.banners for insert to authenticated
  with check ((select public.is_admin()));
drop policy if exists "Admins can change banners" on public.banners;
create policy "Admins can change banners"
  on public.banners for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins can delete banners" on public.banners;
create policy "Admins can delete banners"
  on public.banners for delete to authenticated
  using ((select public.is_admin()));

revoke all on public.banners from anon, authenticated;
grant select, insert, update, delete on public.banners to authenticated;

-- Pictures up to 5 MB. Anyone can view them, only admins can change them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('banners', 'banners', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Admins can list banner images" on storage.objects;
create policy "Admins can list banner images"
  on storage.objects for select to authenticated
  using (bucket_id = 'banners' and (select public.is_admin()));
drop policy if exists "Admins can upload banner images" on storage.objects;
create policy "Admins can upload banner images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'banners' and (select public.is_admin()));
drop policy if exists "Admins can replace banner images" on storage.objects;
create policy "Admins can replace banner images"
  on storage.objects for update to authenticated
  using (bucket_id = 'banners' and (select public.is_admin()))
  with check (bucket_id = 'banners' and (select public.is_admin()));
drop policy if exists "Admins can delete banner images" on storage.objects;
create policy "Admins can delete banner images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'banners' and (select public.is_admin()));
