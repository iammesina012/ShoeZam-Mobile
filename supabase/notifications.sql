-- ShoeZam: order update notifications
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).
-- Run orders.sql first.

-- 1. notifications: one row each time an order is placed or its status changes.
--    The message itself is written by the app from the status, so it isn't stored.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_id_idx
  on public.notifications (user_id, created_at desc);
create index if not exists notifications_order_id_idx on public.notifications (order_id);

-- 2. Row-level security: a user sees only their own notifications and can mark them
--    as read. The app can't create or delete them.
alter table public.notifications enable row level security;

drop policy if exists "Users can read their own notifications" on public.notifications;
create policy "Users can read their own notifications"
  on public.notifications for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can mark their own notifications as read" on public.notifications;
create policy "Users can mark their own notifications as read"
  on public.notifications for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. The database adds the notification by itself, whoever changes the order
--    (place_order, an admin, or cancel_order). Only the 20 newest per customer are kept;
--    older ones are deleted when a new one is added.
create or replace function public.notify_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, order_id, status)
  values (new.user_id, new.id, new.status);

  -- keep only this customer's 20 newest.
  delete from public.notifications
  where user_id = new.user_id
    and id not in (
      select id from public.notifications
      where user_id = new.user_id
      order by created_at desc, id desc
      limit 20
    );

  return new;
end;
$$;

drop trigger if exists orders_notify_placed on public.orders;
create trigger orders_notify_placed
  after insert on public.orders
  for each row execute function public.notify_order_status();

drop trigger if exists orders_notify_status on public.orders;
create trigger orders_notify_status
  after update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.notify_order_status();

-- 4. Permissions: signed-in users can read, and can change only "is_read".
--    Nobody calls the trigger function directly.
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;

revoke all on function public.notify_order_status() from public, anon, authenticated;
