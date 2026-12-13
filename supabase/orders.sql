-- ShoeZam: orders and order_items tables, and the place_order function
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).

-- 1. orders: one row per placed order.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  status text not null default 'placed'
    check (status in ('placed', 'processing', 'shipping', 'delivered', 'cancelled')),
  payment_method text not null,
  total numeric(12, 2) not null check (total >= 0),
  created_at timestamptz not null default now()
);

-- 2. order_items: the products inside one order. The name and price are copied
--    from the moment of ordering, so an old order never changes if the catalog does.
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null,
  product_name text not null,
  color text not null,
  size text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0)
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- 3. Row-level security: a user can only READ their own orders and items.
--    There is no insert/update/delete rule on purpose: the app can't write to these
--    tables directly, so nobody can invent an order or change a status. Orders are
--    created only through place_order() below.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Users can read their own orders" on public.orders;
create policy "Users can read their own orders"
  on public.orders for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can read their own order items" on public.order_items;
create policy "Users can read their own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id and orders.user_id = auth.uid()
    )
  );

-- 4. place_order: creates the order and all its items in one step (all or nothing).
--    The total is calculated here from the items, not sent by the app.
--    "items" is a list like:
--    [{"product_id": "1", "product_name": "...", "color": "...", "size": "...",
--      "quantity": 2, "unit_price": 1500}]
create or replace function public.place_order(p_payment_method text, p_items jsonb)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders;
begin
  if v_user_id is null then
    raise exception 'You must be signed in to place an order.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'An order needs at least one item.';
  end if;

  insert into public.orders (user_id, payment_method, total)
  values (
    v_user_id,
    p_payment_method,
    (
      select coalesce(sum((item ->> 'quantity')::integer * (item ->> 'unit_price')::numeric), 0)
      from jsonb_array_elements(p_items) as item
    )
  )
  returning * into v_order;

  insert into public.order_items (order_id, product_id, product_name, color, size, quantity, unit_price)
  select
    v_order.id,
    item ->> 'product_id',
    item ->> 'product_name',
    item ->> 'color',
    item ->> 'size',
    (item ->> 'quantity')::integer,
    (item ->> 'unit_price')::numeric
  from jsonb_array_elements(p_items) as item;

  -- The bag is emptied in the same step (bag.sql creates the bag_items table), so an
  -- order can never be saved while its items are still sitting in the bag.
  delete from public.bag_items where user_id = v_user_id;

  return v_order;
end;
$;

-- 5. Permissions: this project does not hand them out automatically.
--    Signed-in users can read their orders and call place_order. Nobody else gets anything.
revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;
grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;

revoke all on function public.place_order(text, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text, jsonb) to authenticated;
