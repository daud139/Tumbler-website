create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  full_name text not null,
  phone text not null,
  email text not null,
  address text not null,
  city text not null,
  postal_code text not null,
  delivery_note text,
  payment_method text not null default 'Cash on Delivery',
  pairing text not null,
  quantity integer not null check (quantity > 0),
  gift_box boolean not null default false,
  order_total numeric(10, 2) not null check (order_total >= 0),
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

revoke all on table public.orders from anon;
grant insert on table public.orders to anon;

revoke all on table public.orders from authenticated;
grant select on table public.orders to authenticated;

drop policy if exists "Allow anonymous order creation" on public.orders;
create policy "Allow anonymous order creation"
on public.orders
for insert
to anon
with check (true);

drop policy if exists "Allow authenticated orders read" on public.orders;
create policy "Allow authenticated orders read"
on public.orders
for select
to authenticated
using ((auth.jwt() ->> 'email') = 'daudibnemusa@gmail.com');
