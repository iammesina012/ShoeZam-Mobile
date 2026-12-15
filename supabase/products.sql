-- ShoeZam: products table and the shoe pictures bucket
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing and never overwrites edits).
-- Run admin_role.sql first: the rules below use is_admin().
--
-- What it sets up:
--   1. a "products" table (what used to be hard-coded in src/data/products.ts)
--   2. rules: everyone signed in can read the visible products, only admins can add,
--      change or delete them, and only admins can see the hidden ones
--   3. a storage bucket "products" for the shoe pictures (anyone can view, only admins
--      can upload, replace or delete)
--   4. the 5 current products, copied in with the same ids
--
-- The ids "1" to "5" must stay exactly as they are: bags, wishlists and old orders only
-- remember the product id, so changing them would make those shoes disappear.

-- 1. The table.
--    id           text, so the old ids "1" to "5" keep working. New products get a
--                 generated id.
--    brand        the brand name as it is shown (the filters use the name).
--    price        in pesos, with cents.
--    colors       a list like [{"name": "Core Black", "swatch": "#202020"}].
--    sizes        a list like {7, 7.5, 8} (text, because sizes like "7.5" are not whole numbers).
--    image_url    the web address of the picture in the "products" bucket. Empty for the
--                 5 current products: the app still shows their built-in pictures until
--                 an admin uploads a new one.
--    is_hidden    true hides a product from customers without deleting it.
create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null check (length(trim(name)) > 0),
  brand text not null check (length(trim(brand)) > 0),
  price numeric(12, 2) not null check (price >= 0),
  description text not null default '',
  colors jsonb not null default '[]'::jsonb check (jsonb_typeof(colors) = 'array'),
  sizes text[] not null default '{}',
  image_url text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Row-level security.
--    Customers see only visible products. Admins see everything and are the only ones who
--    can change anything. (select public.is_admin()) is written this way so the database
--    checks it once per request, not once per row.
alter table public.products enable row level security;

drop policy if exists "Signed-in users can read visible products" on public.products;
create policy "Signed-in users can read visible products"
  on public.products for select
  to authenticated
  using (not is_hidden or (select public.is_admin()));

drop policy if exists "Admins can add products" on public.products;
create policy "Admins can add products"
  on public.products for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can change products" on public.products;
create policy "Admins can change products"
  on public.products for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete
  to authenticated
  using ((select public.is_admin()));

-- Permissions: this project does not hand them out automatically. Only signed-in users
-- get access, and the rules above still decide who may do what.
revoke all on public.products from anon, authenticated;
grant select, insert, update, delete on public.products to authenticated;

-- 3. The pictures bucket. Only images up to 5 MB are accepted (jpeg, png, webp).
--    The bucket is public so the pictures load for everyone through their address, with
--    no rule needed for viewing. The rules below only let admins change the files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'products',
  'products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can list product pictures" on storage.objects;
create policy "Admins can list product pictures"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'products' and (select public.is_admin()));

drop policy if exists "Admins can upload product pictures" on storage.objects;
create policy "Admins can upload product pictures"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'products' and (select public.is_admin()));

drop policy if exists "Admins can replace product pictures" on storage.objects;
create policy "Admins can replace product pictures"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'products' and (select public.is_admin()))
  with check (bucket_id = 'products' and (select public.is_admin()));

drop policy if exists "Admins can delete product pictures" on storage.objects;
create policy "Admins can delete product pictures"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'products' and (select public.is_admin()));

-- 4. The 5 current products, copied from src/data/products.ts. The description is empty
--    on purpose: real descriptions are written by an admin. "on conflict do nothing"
--    means running this file again never overwrites what an admin changed. The created_at
--    times are one second apart so the products keep this order in the lists.
insert into public.products (id, name, brand, price, colors, sizes, created_at)
values
  (
    '1',
    'Blondey McCoy X Adidas Superstar 80',
    'Adidas',
    24995,
    '[{"name": "Cloud White", "swatch": "#F5F5F0"}, {"name": "Core Black", "swatch": "#202020"}, {"name": "Red", "swatch": "#C62828"}]'::jsonb,
    array['6.5', '7', '7.5', '8', '8.5', '9', '9.5'],
    '2026-01-01 00:00:01+00'
  ),
  (
    '2',
    'Converse Chuck 70 Trippy Heel Men''s',
    'Converse',
    2774.87,
    '[{"name": "Cream", "swatch": "#E8DDC7"}, {"name": "Charcoal", "swatch": "#414141"}, {"name": "Blue", "swatch": "#4169A1"}]'::jsonb,
    array['7', '7.5', '8', '8.5', '9', '9.5', '10'],
    '2026-01-01 00:00:02+00'
  ),
  (
    '3',
    'New Balance 574 Core Men''s',
    'New Balance',
    4995,
    '[{"name": "Black", "swatch": "#111111"}, {"name": "Iron Grey", "swatch": "#9CA3AF"}, {"name": "Blue", "swatch": "#1E3A8A"}]'::jsonb,
    array['7', '7.5', '8', '8.5', '9', '9.5', '10'],
    '2026-01-01 00:00:03+00'
  ),
  (
    '4',
    'Nike SB Ben & Jerry''s Dunk Low Pro 2020',
    'Nike',
    88995,
    '[{"name": "Mint", "swatch": "#73C6A5"}, {"name": "Pink", "swatch": "#E88CA8"}, {"name": "Yellow", "swatch": "#F2C94C"}]'::jsonb,
    array['7', '7.5', '8', '8.5', '9', '9.5', '10'],
    '2026-01-01 00:00:04+00'
  ),
  (
    '5',
    'Vans Old Skool LX Comme Des Garcons',
    'Vans',
    8495,
    '[{"name": "Black", "swatch": "#202020"}, {"name": "Burgundy", "swatch": "#7A263A"}, {"name": "Olive", "swatch": "#6B7043"}]'::jsonb,
    array['7', '7.5', '8', '8.5', '9', '9.5', '10'],
    '2026-01-01 00:00:05+00'
  )
on conflict (id) do nothing;
