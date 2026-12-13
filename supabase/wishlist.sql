-- ShoeZam: wishlist table
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).

-- 1. The table: one row per hearted product. "product_id" is the product's id
--    from the app's catalog (for example "3"). A user can heart a product only
--    once (the pair user_id + product_id is the key). "user_id" is filled in
--    automatically from the signed-in user, and the rows are deleted if that
--    user is deleted.
create table if not exists public.wishlist (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- 2. Row-level security: every row can only be seen and changed by its owner.
--    Un-hearting a product deletes its row, so there is a delete rule here.
alter table public.wishlist enable row level security;

drop policy if exists "Users can read their own wishlist" on public.wishlist;
create policy "Users can read their own wishlist"
  on public.wishlist for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add to their own wishlist" on public.wishlist;
create policy "Users can add to their own wishlist"
  on public.wishlist for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove from their own wishlist" on public.wishlist;
create policy "Users can remove from their own wishlist"
  on public.wishlist for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Permissions: this project does not hand them out automatically. Without these
--    lines every request fails with "permission denied". Only signed-in users get
--    access, and the row-level security rules above still limit them to their own rows.
revoke all on public.wishlist from anon, authenticated;
grant select, insert, delete on public.wishlist to authenticated;
