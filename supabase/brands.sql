-- ShoeZam: brands table and the brand logos bucket
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing and never overwrites edits).
-- Run admin_role.sql and products.sql first: the rules below use is_admin() and the
-- products table.
--
-- What it sets up:
--   1. a "brands" table (what used to be hard-coded in src/data/brands.ts)
--   2. rules: everyone signed in can read the brands, only admins can add, change or
--      delete them
--   3. a storage bucket "brands" for the logos (anyone can view, only admins can upload,
--      replace or delete)
--   4. a link from products.brand to brands.name, so a product can only use a brand that
--      exists, renaming a brand renames it on its products too, and a brand that still
--      has products cannot be deleted
--   5. the 5 current brands. Their logo is empty on purpose: an admin uploads the logos
--      (the app shows the brand name until then).

-- 1. The table.
--    id        text, a generated id like the products have. It is used in the address of
--              the brand page.
--    name      the name as it is shown. Products store this same name.
--    logo_url  the web address of the logo in the "brands" bucket.
create table if not exists public.brands (
  id text primary key default gen_random_uuid()::text,
  name text not null unique check (length(trim(name)) > 0),
  logo_url text,
  created_at timestamptz not null default now()
);

-- 2. Row-level security.
alter table public.brands enable row level security;

drop policy if exists "Signed-in users can read brands" on public.brands;
create policy "Signed-in users can read brands"
  on public.brands for select
  to authenticated
  using (true);

drop policy if exists "Admins can add brands" on public.brands;
create policy "Admins can add brands"
  on public.brands for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can change brands" on public.brands;
create policy "Admins can change brands"
  on public.brands for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete brands" on public.brands;
create policy "Admins can delete brands"
  on public.brands for delete
  to authenticated
  using ((select public.is_admin()));

-- Permissions: this project does not hand them out automatically.
revoke all on public.brands from anon, authenticated;
grant select, insert, update, delete on public.brands to authenticated;

-- 3. The logos bucket. Only images up to 5 MB are accepted (jpeg, png, webp). The bucket
--    is public so the logos load for everyone through their address.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'brands',
  'brands',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can list brand logos" on storage.objects;
create policy "Admins can list brand logos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'brands' and (select public.is_admin()));

drop policy if exists "Admins can upload brand logos" on storage.objects;
create policy "Admins can upload brand logos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'brands' and (select public.is_admin()));

drop policy if exists "Admins can replace brand logos" on storage.objects;
create policy "Admins can replace brand logos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'brands' and (select public.is_admin()))
  with check (bucket_id = 'brands' and (select public.is_admin()));

drop policy if exists "Admins can delete brand logos" on storage.objects;
create policy "Admins can delete brand logos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'brands' and (select public.is_admin()));

-- 4. The 5 current brands, in the order they are shown. "on conflict do nothing" means
--    running this file again never overwrites what an admin changed. This must come
--    before the link in step 5, which needs these names to exist.
insert into public.brands (name, created_at)
values
  ('Adidas', '2026-01-01 00:00:01+00'),
  ('Converse', '2026-01-01 00:00:02+00'),
  ('New Balance', '2026-01-01 00:00:03+00'),
  ('Nike', '2026-01-01 00:00:04+00'),
  ('Vans', '2026-01-01 00:00:05+00')
on conflict (name) do nothing;

-- 5. Link products.brand to brands.name.
--    on update cascade: renaming a brand renames it on all its products.
--    on delete restrict: a brand that still has products cannot be deleted.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'products_brand_fkey'
  ) then
    alter table public.products
      add constraint products_brand_fkey
      foreign key (brand) references public.brands (name)
      on update cascade
      on delete restrict;
  end if;
end $$;
