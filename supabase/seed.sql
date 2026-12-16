-- Placeholder Seed Data for ENIE (Men, Women, Unisex, no footwear)
-- Replace placeholder prices and images with client-confirmed values before launch.

insert into categories (name, slug, gender, icon_name, sort_order) values
  ('T-Shirts', 't-shirts', 'men', 'shirt', 1),
  ('Hoodies', 'hoodies', 'men', 'layers', 2),
  ('Shirts', 'shirts', 'men', 'shirt', 3),
  ('Women''s Tops', 'womens-tops', 'women', 'sparkles', 4),
  ('Dresses', 'dresses', 'women', 'sparkles', 5),
  ('Trousers & Jeans', 'trousers-jeans', 'unisex', 'scissors', 6)
on conflict (slug) do nothing;

insert into products (name, slug, description, gender, category_id, price_ngn, compare_at_price_ngn, badge, status)
select
  'Hope Graphic Tee',
  'hope-graphic-tee',
  'PLACEHOLDER: Relaxed everyday cotton tee for men and women.',
  'unisex',
  id,
  25000,
  null,
  'new',
  'active'
from categories where slug = 't-shirts'
on conflict (slug) do nothing;

insert into products (name, slug, description, gender, category_id, price_ngn, compare_at_price_ngn, badge, status)
select
  'Bright Days Heavyweight Hoodie',
  'bright-days-hoodie',
  'PLACEHOLDER: Cozy fleece hoodie with subtle ENIE embroidery.',
  'men',
  id,
  45000,
  52000,
  'sale',
  'active'
from categories where slug = 'hoodies'
on conflict (slug) do nothing;

insert into products (name, slug, description, gender, category_id, price_ngn, compare_at_price_ngn, badge, status)
select
  'Sunrise Ribbed Crop Top',
  'sunrise-ribbed-top',
  'PLACEHOLDER: Soft stretch ribbed top designed for everyday movement.',
  'women',
  id,
  22000,
  null,
  'new',
  'active'
from categories where slug = 'womens-tops'
on conflict (slug) do nothing;

insert into products (name, slug, description, gender, category_id, price_ngn, compare_at_price_ngn, badge, status)
select
  'Dreamer Midi Shirt Dress',
  'dreamer-midi-dress',
  'PLACEHOLDER: Breathable relaxed midi dress with clean drape.',
  'women',
  id,
  48000,
  null,
  'new',
  'active'
from categories where slug = 'dresses'
on conflict (slug) do nothing;

insert into products (name, slug, description, gender, category_id, price_ngn, compare_at_price_ngn, badge, status)
select
  'Lagos Casual Linen Shirt',
  'lagos-casual-shirt',
  'PLACEHOLDER: Crisp short-sleeve shirt built for warm days.',
  'men',
  id,
  35000,
  null,
  null,
  'active'
from categories where slug = 'shirts'
on conflict (slug) do nothing;

insert into products (name, slug, description, gender, category_id, price_ngn, compare_at_price_ngn, badge, status)
select
  'Everyday Wide-Leg Trousers',
  'everyday-wide-trousers',
  'PLACEHOLDER: Relaxed-fit trousers styled for both men and women.',
  'unisex',
  id,
  38000,
  44000,
  'sale',
  'active'
from categories where slug = 'trousers-jeans'
on conflict (slug) do nothing;

-- Seed variants for each active product
insert into product_variants (product_id, size, color_name, color_hex, sku, stock_qty)
select p.id, s.size::garment_size, 'Obsidian Black', '#0B0B0B', upper(replace(p.slug, '-', '')) || '-' || s.size || '-BLK', 10
from products p
cross join (values ('S'), ('M'), ('L'), ('XL')) as s(size)
on conflict (sku) do nothing;
