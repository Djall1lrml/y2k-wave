-- Step 2 of 4. Row Level Security, grants, image bucket, and realtime for new orders.
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.wilayas enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

create policy "admins read admins" on public.admins
  for select using (public.is_admin());

create policy "public read active categories" on public.categories
  for select using (is_active or public.is_admin());
create policy "admin write categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "public read active products" on public.products
  for select using (is_active or public.is_admin());
create policy "admin write products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

create policy "public read product images" on public.product_images
  for select using (true);
create policy "admin write product images" on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "public read wilayas" on public.wilayas
  for select using (true);
create policy "admin write wilayas" on public.wilayas
  for all using (public.is_admin()) with check (public.is_admin());

-- Orders are admin-only. Customers create orders only through place_order().
create policy "admin all orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all order items" on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all status history" on public.order_status_history
  for all using (public.is_admin()) with check (public.is_admin());

-- Grants. RLS still decides what each role can actually see or change.
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to anon, authenticated;

-- Product image bucket: public read, admin write.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product images public read" on storage.objects
  for select using (bucket_id = 'product-images');
create policy "admins insert product images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
create policy "admins update product images" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());
create policy "admins delete product images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- Realtime: lets the admin panel receive new orders.
alter publication supabase_realtime add table public.orders;
