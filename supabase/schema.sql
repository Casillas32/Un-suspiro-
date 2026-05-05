create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  season text not null check (season in ('navidad', 'halloween', 'bisuteria', 'aceites_esenciales', 'dia_de_muertos', 'san_valentin', 'otros')),
  price numeric(10,2) not null check (price >= 0),
  stock integer not null check (stock >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  total numeric(10,2) not null check (total >= 0),
  transfer_reference text,
  payment_proof_url text,
  status text not null default 'pendiente_pago' check (status in ('pendiente_pago', 'pagado', 'cancelado')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0)
);

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  movement_type text not null check (movement_type in ('restock', 'sale', 'adjustment')),
  quantity integer not null,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, full_name, is_admin)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.confirm_order_payment(order_uuid uuid)
returns void
language plpgsql
security definer
as $$
declare
  current_status text;
  line record;
begin
  select status into current_status
  from public.orders
  where id = order_uuid
  for update;

  if current_status is null then
    raise exception 'Pedido no encontrado';
  end if;

  if current_status <> 'pendiente_pago' then
    raise exception 'Pedido ya procesado';
  end if;

  for line in
    select oi.product_id, oi.quantity
    from public.order_items oi
    where oi.order_id = order_uuid
  loop
    update public.products
    set stock = stock - line.quantity,
        updated_at = timezone('utc', now())
    where id = line.product_id
      and stock >= line.quantity;

    if not found then
      raise exception 'Stock insuficiente para uno o más productos';
    end if;

    insert into public.inventory_movements (product_id, order_id, movement_type, quantity, note)
    values (line.product_id, order_uuid, 'sale', -line.quantity, 'Descuento por pago confirmado');
  end loop;

  update public.orders
  set status = 'pagado',
      updated_at = timezone('utc', now())
  where id = order_uuid;
end;
$$;

-- Row Level Security (RLS): sin políticas, Supabase bloquea inserts/updates desde el cliente.
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_movements enable row level security;

-- profiles: cada usuario ve/edita su propio perfil
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- products: lectura pública de activos; admin puede todo
drop policy if exists "products_select_public_active" on public.products;
create policy "products_select_public_active"
on public.products for select
to anon, authenticated
using (active = true);

drop policy if exists "products_select_admin_all" on public.products;
create policy "products_select_admin_all"
on public.products for select
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

drop policy if exists "products_insert_admin" on public.products;
create policy "products_insert_admin"
on public.products for insert
to authenticated
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

drop policy if exists "products_update_admin" on public.products;
create policy "products_update_admin"
on public.products for update
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

drop policy if exists "products_delete_admin" on public.products;
create policy "products_delete_admin"
on public.products for delete
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- orders: cada usuario ve sus pedidos; admin ve todos
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own"
on public.orders for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "orders_select_admin_all" on public.orders;
create policy "orders_select_admin_all"
on public.orders for select
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own"
on public.orders for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "orders_update_admin" on public.orders;
create policy "orders_update_admin"
on public.orders for update
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- order_items: ligados a pedidos del usuario; admin puede todo
drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own"
on public.order_items for select
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = auth.uid()
  )
);

drop policy if exists "order_items_select_admin_all" on public.order_items;
create policy "order_items_select_admin_all"
on public.order_items for select
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

drop policy if exists "order_items_insert_own" on public.order_items;
create policy "order_items_insert_own"
on public.order_items for insert
to authenticated
with check (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = auth.uid()
  )
);

drop policy if exists "order_items_delete_admin" on public.order_items;
create policy "order_items_delete_admin"
on public.order_items for delete
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- inventory_movements: solo admin (opcional para auditoría)
drop policy if exists "inventory_movements_select_admin" on public.inventory_movements;
create policy "inventory_movements_select_admin"
on public.inventory_movements for select
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

