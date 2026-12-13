-- ShoeZam: payment_methods table (saved payment methods)
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).
--
-- IMPORTANT: payments in this app are simulated. This table only stores a MASKED
-- identifier (for example "•••• 1234" or "j***@mail.com"). The app never sends a
-- full card number or account number, and this table must never hold one.

-- 1. The table: one row per saved payment method. "user_id" is filled in
--    automatically from the signed-in user, and the rows are deleted if that
--    user is deleted.
create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  provider text not null
    check (provider in ('GCash', 'Maya', 'PayPal', 'MariBank', 'Visa', 'Mastercard')),
  category text not null check (category in ('ewallet', 'card')),
  account_name text not null,
  masked_identifier text not null,
  created_at timestamptz not null default now()
);

create index if not exists payment_methods_user_id_idx on public.payment_methods (user_id);

-- 2. Row-level security: every row can only be seen and changed by its owner.
alter table public.payment_methods enable row level security;

drop policy if exists "Users can read their own payment methods" on public.payment_methods;
create policy "Users can read their own payment methods"
  on public.payment_methods for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own payment methods" on public.payment_methods;
create policy "Users can add their own payment methods"
  on public.payment_methods for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own payment methods" on public.payment_methods;
create policy "Users can update their own payment methods"
  on public.payment_methods for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove their own payment methods" on public.payment_methods;
create policy "Users can remove their own payment methods"
  on public.payment_methods for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Permissions: this project does not hand them out automatically. Without these
--    lines every request fails with "permission denied". Only signed-in users get
--    access, and the row-level security rules above still limit them to their own rows.
revoke all on public.payment_methods from anon, authenticated;
grant select, insert, update, delete on public.payment_methods to authenticated;
