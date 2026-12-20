-- ShoeZam: lets a customer turn order update notifications off
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice.
-- Run notifications.sql first. If you run notifications.sql again, run this file again
-- too, because it replaces the function below.

-- 1. One on/off setting per customer. Everyone starts with it on.
alter table public.profiles
  add column if not exists order_notifications boolean not null default true;

-- 2. A signed-in user may change it (their own row only, by the existing policy).
grant update (order_notifications) on public.profiles to authenticated;

-- 3. Same function as in notifications.sql, plus the check at the start.
create or replace function public.notify_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- do nothing if the customer turned order updates off.
  if not coalesce(
    (select order_notifications from public.profiles where id = new.user_id),
    true
  ) then
    return new;
  end if;

  insert into public.notifications (user_id, order_id, status)
  values (new.user_id, new.id, new.status);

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
