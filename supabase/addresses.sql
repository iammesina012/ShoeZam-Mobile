-- ShoeZam: addresses table
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run twice (it only adds what is missing).

-- 1. The table: one row per saved address. "user_id" says whose address it is
--    (it is filled in automatically from the signed-in user), and the rows are
--    deleted automatically if that user is deleted.
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  full_name text not null,
  phone_number text not null,
  address_line1 text not null,
  address_line2 text not null default '',
  city text not null,
  province text not null,
  barangay text not null,
  postal_code text not null,
  created_at timestamptz not null default now()
);

-- Makes "get my addresses" fast.
create index if not exists addresses_user_id_idx on public.addresses (user_id);

-- 2. Row-level security: every address can only be seen and changed by its owner.
alter table public.addresses enable row level security;

drop policy if exists "Users can read their own addresses" on public.addresses;
create policy "Users can read their own addresses"
  on public.addresses for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own addresses" on public.addresses;
create policy "Users can add their own addresses"
  on public.addresses for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own addresses" on public.addresses;
create policy "Users can update their own addresses"
  on public.addresses for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove their own addresses" on public.addresses;
create policy "Users can remove their own addresses"
  on public.addresses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Permissions: this project does not hand them out automatically. Without these
-- lines every request fails with "permission denied". Only signed-in users get
-- access, and the row-level security rules above still limit them to their own rows.
revoke all on public.addresses from anon, authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
