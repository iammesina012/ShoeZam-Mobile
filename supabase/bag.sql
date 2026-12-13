-- ShoeZam: bag_items table (the shopping bag)
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).
-- Run it AFTER orders.sql: section 4 replaces place_order so it also empties the bag.

-- 1. The table: one row per bag line. The same shoe in a different color or size
--    is a different line (the key is user + product + color + size).
--    "user_id" is filled in automatically from the signed-in user, and the rows
--    are deleted if that user is deleted.
create table if not exists public.bag_items (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id text not null,
  color text not null,
  size text not null,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id, color, size)
);

-- 2. Row-level security: every row can only be seen and changed by its owner.
alter table public.bag_items enable row level security;

drop policy if exists "Users can read their own bag" on public.bag_items;
create policy "Users can read their own bag"
  on public.bag_items for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add to their own bag" on public.bag_items;
create policy "Users can add to their own bag"
  on public.bag_items for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can change their own bag" on public.bag_items;
create policy "Users can change their own bag"
  on public.bag_items for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove from their own bag" on public.bag_items;
create policy "Users can remove from their own bag"
  on public.bag_items for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Permissions: this project does not hand them out automatically. Without these
--    lines every request fails with "permission denied". Only signed-in users get
--    access, and the row-level security rules above still limit them to their own rows.
revoke all on public.bag_items from anon, authenticated;
grant select, insert, update, delete on public.bag_items to authenticated;

-- 4. place_order (from orders.sql) now also empties the bag in the same step.
--    This is the same function as in orders.sql plus one extra line.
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

  -- The bag is emptied in the same step, so an order can never be saved while
  -- its items are still sitting in the bag (or the other way around).
  delete from public.bag_items where user_id = v_user_id;

  return v_order;
end;
$$;

revoke all on function public.place_order(text, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text, jsonb) to authenticated;
