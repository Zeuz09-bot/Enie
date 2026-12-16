-- ENIE Storefront Initial Schema & RLS Policies

create extension if not exists "pgcrypto";

create type gender_scope as enum ('men', 'women', 'unisex');
create type product_status as enum ('draft', 'active', 'archived');
create type product_badge as enum ('new', 'sale', 'limited');
create type garment_size as enum ('XS', 'S', 'M', 'L', 'XL', 'XXL');
create type order_status as enum (
  'pending_whatsapp',
  'confirmed',
  'paid',
  'dispatched',
  'delivered',
  'cancelled'
);
create type user_role as enum ('customer', 'staff', 'admin');

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  gender gender_scope not null default 'unisex',
  image_url text,
  icon_name text not null default 'shirt',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  gender gender_scope not null default 'unisex',
  category_id uuid references categories(id) on delete set null,
  price_ngn integer not null check (price_ngn >= 0),
  compare_at_price_ngn integer check (compare_at_price_ngn is null or compare_at_price_ngn >= 0),
  badge product_badge,
  status product_status not null default 'draft',
  created_at timestamptz not null default now()
);

create index if not exists idx_products_gender_status on products (gender, status);
create index if not exists idx_products_category_status on products (category_id, status);

create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  size garment_size not null,
  color_name text not null,
  color_hex text not null default '#0B0B0B',
  sku text not null unique,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  is_active boolean not null default true
);

create index if not exists idx_variants_product on product_variants (product_id);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  access_token_hash text not null,
  idempotency_key uuid not null unique,
  customer_name text not null,
  customer_phone text not null,
  delivery_area text not null,
  delivery_address text not null,
  order_note text,
  subtotal_ngn integer not null check (subtotal_ngn >= 0),
  delivery_fee_ngn integer not null default 0 check (delivery_fee_ngn >= 0),
  total_ngn integer not null check (total_ngn >= 0),
  status order_status not null default 'pending_whatsapp',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  product_name_snapshot text not null,
  size_snapshot garment_size not null,
  color_snapshot text not null,
  unit_price_ngn_snapshot integer not null check (unit_price_ngn_snapshot >= 0),
  quantity integer not null check (quantity > 0)
);

create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on all tables
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table product_images enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table inquiries enable row level security;

-- Helper function to check admin role
create or replace function is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Profiles policies
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

-- Public catalog read policies
create policy "Public can view active categories"
  on categories for select
  using (is_active = true or is_admin());

create policy "Public can view active products"
  on products for select
  using (status = 'active' or is_admin());

create policy "Public can view active variants of active products"
  on product_variants for select
  using (
    (
      is_active = true
      and exists (
        select 1 from products p
        where p.id = product_variants.product_id and p.status = 'active'
      )
    )
    or is_admin()
  );

create policy "Public can view images of active products"
  on product_images for select
  using (
    exists (
      select 1 from products p
      where p.id = product_images.product_id and p.status = 'active'
    )
    or is_admin()
  );

-- Admin write policies
create policy "Admins manage categories"
  on categories for all
  using (is_admin())
  with check (is_admin());

create policy "Admins manage products"
  on products for all
  using (is_admin())
  with check (is_admin());

create policy "Admins manage variants"
  on product_variants for all
  using (is_admin())
  with check (is_admin());

create policy "Admins manage images"
  on product_images for all
  using (is_admin())
  with check (is_admin());

-- Orders and inquiries: zero anon access; admin only via RLS (server route uses secret key)
create policy "Admins manage orders"
  on orders for all
  using (is_admin())
  with check (is_admin());

create policy "Admins view order items"
  on order_items for select
  using (is_admin());

create policy "Admins view inquiries"
  on inquiries for select
  using (is_admin());
