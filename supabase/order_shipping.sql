-- ShoeZam: save the delivery address with each order
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
--
-- Why: the order details screen shows where the order was sent. The address must be
-- copied into the order when it is placed, because the saved addresses in
-- "My Addresses" can be edited later and an old order must keep what was true then.
--
-- What it does:
--   1. adds shipping_* columns to orders (empty for orders placed before this change)
--   2. replaces place_order so it also takes the address and saves it with the order

-- 1. The address columns. They stay empty for old orders, so they are not "not null".
alter table public.orders
  add column if not exists shipping_full_name text,
  add column if not exists shipping_phone_number text,
  add column if not exists shipping_address_line1 text,
  add column if not exists shipping_address_line2 text,
  add column if not exists shipping_barangay text,
  add column if not exists shipping_city text,
  add column if not exists shipping_province text,
  add column if not exists shipping_postal_code text;

-- 2. place_order now has a third input (the address), so it is a different function.
--    The old two-input version is removed so only one version exists.
drop function if exists public.place_order(text, jsonb);

create or replace function public.place_order(
  p_payment_method text,
  p_items jsonb,
  p_shipping jsonb
)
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

  -- an order needs a delivery address (the second line is the only optional part).
  if p_shipping is null or jsonb_typeof(p_shipping) <> 'object'
     or coalesce(trim(p_shipping ->> 'full_name'), '') = ''
     or coalesce(trim(p_shipping ->> 'phone_number'), '') = ''
     or coalesce(trim(p_shipping ->> 'address_line1'), '') = ''
     or coalesce(trim(p_shipping ->> 'barangay'), '') = ''
     or coalesce(trim(p_shipping ->> 'city'), '') = ''
     or coalesce(trim(p_shipping ->> 'province'), '') = ''
     or coalesce(trim(p_shipping ->> 'postal_code'), '') = '' then
    raise exception 'An order needs a complete delivery address.';
  end if;

  insert into public.orders (
    user_id, payment_method, total,
    shipping_full_name, shipping_phone_number, shipping_address_line1,
    shipping_address_line2, shipping_barangay, shipping_city,
    shipping_province, shipping_postal_code
  )
  values (
    v_user_id,
    p_payment_method,
    (
      select coalesce(sum((item ->> 'quantity')::integer * (item ->> 'unit_price')::numeric), 0)
      from jsonb_array_elements(p_items) as item
    ),
    trim(p_shipping ->> 'full_name'),
    trim(p_shipping ->> 'phone_number'),
    trim(p_shipping ->> 'address_line1'),
    nullif(trim(coalesce(p_shipping ->> 'address_line2', '')), ''),
    trim(p_shipping ->> 'barangay'),
    trim(p_shipping ->> 'city'),
    trim(p_shipping ->> 'province'),
    trim(p_shipping ->> 'postal_code')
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

revoke all on function public.place_order(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text, jsonb, jsonb) to authenticated;
