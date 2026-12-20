-- Step 1 of 4. Tables, the is_admin() helper, and the wilayas table.
create extension if not exists pgcrypto;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_ar text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  slug text not null unique,
  name_en text not null,
  name_ar text,
  description_en text,
  description_ar text,
  brand text,
  condition text not null default 'new' check (condition in ('new', 'used', 'refurbished')),
  price numeric(12,2) not null check (price >= 0),
  old_price numeric(12,2) check (old_price is null or old_price >= price),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  specifications jsonb not null default '{}'::jsonb,
  included_in_box text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0
);

create table public.wilayas (
  code integer primary key check (code between 1 and 58),
  name_en text not null,
  name_ar text not null,
  home_fee numeric(12,2) check (home_fee is null or home_fee >= 0),
  desk_fee numeric(12,2) check (desk_fee is null or desk_fee >= 0),
  estimated_days text,
  is_delivery_enabled boolean not null default false
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_name text not null,
  phone text not null,
  wilaya_code integer references public.wilayas(code),
  commune text,
  address text not null,
  notes text,
  delivery_method text not null default 'home' check (delivery_method in ('home', 'desk')),
  delivery_fee numeric(12,2) not null default 0,
  subtotal numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned')),
  delivery_status text not null default 'preparing'
    check (delivery_status in ('preparing', 'ready', 'dispatched', 'in_transit', 'delivered', 'failed', 'returned')),
  payment_method text not null default 'cod',
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(12,2) not null,
  quantity integer not null check (quantity > 0)
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  changed_by uuid references auth.users(id),
  changed_at timestamptz not null default now()
);
