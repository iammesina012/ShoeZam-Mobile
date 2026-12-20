-- ShoeZam: a picture for each color of a product
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
-- Run products.sql first.
--
-- Saved as json: color name -> picture address, for example {"Blue": "https://..."}.
-- A color with no picture shows the product's main picture. The pictures go in the
-- "products" bucket, so the existing rules already apply to them.

alter table public.products
  add column if not exists color_images jsonb not null default '{}'::jsonb;
