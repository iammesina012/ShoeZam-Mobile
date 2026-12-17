-- ShoeZam: lets customers cancel their own order while it is still "placed"
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
-- Run orders.sql first.
--
-- Customers still have no permission to change the orders table themselves. This function
-- is the only way, and it can only do one thing: set an order to "cancelled", and only if
--   - the order belongs to the person calling it, and
--   - its status is still "placed" (once an admin moves it on, it can't be cancelled).

create or replace function public.cancel_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders
  set status = 'cancelled'
  where id = p_order_id
    and user_id = auth.uid()
    and status = 'placed';

  if not found then
    raise exception 'This order can no longer be cancelled.';
  end if;
end;
$$;

revoke all on function public.cancel_order(uuid) from public, anon, authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
