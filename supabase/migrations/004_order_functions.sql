-- Step 4 of 4. Checkout and admin status changes. Both run in the database.
create or replace function public.place_order(p_customer jsonb, p_items jsonb, p_delivery_method text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_item jsonb;
  v_product products%rowtype;
  v_wilaya wilayas%rowtype;
  v_code integer;
  v_qty integer;
  v_fee numeric(12,2);
  v_subtotal numeric(12,2) := 0;
begin
  if p_delivery_method not in ('home', 'desk') then
    raise exception 'Choose home or desk delivery';
  end if;

  if coalesce(trim(p_customer->>'full_name'), '') = ''
     or coalesce(trim(p_customer->>'phone'), '') = ''
     or coalesce(trim(p_customer->>'address'), '') = '' then
    raise exception 'Name, phone and address are required';
  end if;

  -- The fee comes from the database, never from the browser.
  v_code := (p_customer->>'wilaya_code')::integer;
  select * into v_wilaya from wilayas where code = v_code;
  if not found or not v_wilaya.is_delivery_enabled then
    raise exception 'Delivery is not available to this wilaya';
  end if;

  v_fee := case when p_delivery_method = 'home' then v_wilaya.home_fee else v_wilaya.desk_fee end;
  if v_fee is null then
    raise exception 'Delivery is not available for this option';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty';
  end if;

  -- Pass 1: lock products, check and decrement stock, total at database prices.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty < 1 then raise exception 'Invalid quantity'; end if;

    select * into v_product from products
    where id = (v_item->>'product_id')::uuid and is_active
    for update;

    if not found then raise exception 'A product in your bag is no longer available'; end if;
    if v_product.stock_quantity < v_qty then
      raise exception '% has only % left in stock', v_product.name_en, v_product.stock_quantity;
    end if;

    update products set stock_quantity = stock_quantity - v_qty, updated_at = now()
    where id = v_product.id;

    v_subtotal := v_subtotal + v_product.price * v_qty;
  end loop;

  insert into orders (
    id, customer_name, phone, wilaya_code, commune, address, notes,
    delivery_method, delivery_fee, subtotal, total, status, delivery_status
  ) values (
    v_order_id,
    trim(p_customer->>'full_name'),
    trim(p_customer->>'phone'),
    v_code,
    nullif(trim(p_customer->>'commune'), ''),
    trim(p_customer->>'address'),
    nullif(trim(p_customer->>'notes'), ''),
    p_delivery_method,
    v_fee,
    v_subtotal,
    v_subtotal + v_fee,
    'pending',
    'preparing'
  );

  -- Pass 2: name and price snapshots taken from the database.
  insert into order_items (order_id, product_id, product_name, unit_price, quantity)
  select v_order_id, p.id, p.name_en, p.price, (i->>'quantity')::integer
  from jsonb_array_elements(p_items) as i
  join products p on p.id = (i->>'product_id')::uuid;

  insert into order_status_history (order_id, status) values (v_order_id, 'pending');

  return v_order_id;
end;
$$;

create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order orders%rowtype;
  v_item record;
  v_product products%rowtype;
  v_was_closed boolean;
  v_now_closed boolean;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if p_status not in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned') then
    raise exception 'Invalid status';
  end if;

  select * into v_order from orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;

  v_was_closed := v_order.status in ('cancelled', 'returned');
  v_now_closed := p_status in ('cancelled', 'returned');

  -- Closing an order returns its stock; reopening it takes the stock out again.
  if v_was_closed <> v_now_closed then
    for v_item in
      select product_id, quantity from order_items
      where order_id = p_order_id and product_id is not null
    loop
      if v_now_closed then
        update products set stock_quantity = stock_quantity + v_item.quantity
        where id = v_item.product_id;
      else
        select * into v_product from products where id = v_item.product_id for update;
        if v_product.stock_quantity < v_item.quantity then
          raise exception '% does not have enough stock to reopen this order', v_product.name_en;
        end if;
        update products set stock_quantity = stock_quantity - v_item.quantity
        where id = v_item.product_id;
      end if;
    end loop;
  end if;

  update orders set status = p_status where id = p_order_id;
  insert into order_status_history (order_id, status, changed_by)
  values (p_order_id, p_status, auth.uid());
end;
$$;

revoke all on function public.place_order(jsonb, jsonb, text) from public;
revoke all on function public.set_order_status(uuid, text) from public;
grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;
grant execute on function public.set_order_status(uuid, text) to authenticated;
