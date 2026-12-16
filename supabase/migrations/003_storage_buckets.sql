-- Public storage bucket for ENIE product and category images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Public read access for product images
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- Admin upload, update, and delete access
create policy "Admins manage product images"
  on storage.objects for all
  using (bucket_id = 'product-images' and is_admin())
  with check (bucket_id = 'product-images' and is_admin());
