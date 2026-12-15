-- ShoeZam: lets admins see every order and change its status
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
-- Run admin_role.sql and orders.sql first: the rules below use is_admin() and the orders
-- tables.
--
-- What it sets up:
--   1. admins can read all orders and all order items (customers still see only their own)
--   2. admins can change the status of an order, and nothing else about it: the update
--      permission is given for the "status" column only, so the total, the items, the
--      owner and the address can never be changed this way
--   3. no one can delete orders from the app (unchanged)

-- 1. Reading.
drop policy if exists "Admins can read all orders" on public.orders;
create policy "Admins can read all orders"
  on public.orders for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can read all order items" on public.order_items;
create policy "Admins can read all order items"
  on public.order_items for select
  to authenticated
  using ((select public.is_admin()));

-- 2. Changing the status. The table check on "status" still only allows placed,
--    processing, shipping, delivered or cancelled.
drop policy if exists "Admins can change the status of orders" on public.orders;
create policy "Admins can change the status of orders"
  on public.orders for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant update (status) on public.orders to authenticated;
