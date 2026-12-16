-- Atomic WhatsApp order creation RPC
-- Guarantees server-side price lookup, stock locking, atomic decrement, and idempotency.

create or replace function create_whatsapp_order(
  p_idempotency_key uuid,
  p_order_code text,
  p_access_token_hash text,
  p_customer_name text,
  p_customer_phone text,
  p_delivery_area text,
  p_delivery_address text,
  p_order_note text,
  p_delivery_fee_ngn integer,
  p_items jsonb
)
returns table (
  order_id uuid,
  order_code text,
  subtotal_ngn integer,
  delivery_fee_ngn integer,
  total_ngn integer,
  is_duplicate boolean
)
language plpgsql
security definer
as $$
declare
  v_existing orders%rowtype;
  v_order_id uuid;
  v_subtotal integer := 0;
  v_item jsonb;
  v_variant_id uuid;
  v_qty integer;
  v_variant record;
begin
  -- 1. Idempotency check
  select * into v_existing
  from orders
  where idempotency_key = p_idempotency_key;

  if found then
    return query select
      v_existing.id,
      v_existing.order_code,
      v_existing.subtotal_ngn,
      v_existing.delivery_fee_ngn,
      v_existing.total_ngn,
      true;
    return;
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  -- 2. Validate items, lock variant rows, compute authoritative subtotal
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant_id := (v_item->>'variant_id')::uuid;
    v_qty := (v_item->>'quantity')::integer;

    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid quantity for variant %', v_variant_id;
    end if;

    select
      pv.id as variant_id,
      pv.product_id,
      pv.size,
      pv.color_name,
      pv.stock_qty,
      pv.is_active as variant_active,
      p.name as product_name,
      p.price_ngn,
      p.status as product_status
    into v_variant
    from product_variants pv
    join products p on p.id = pv.product_id
    where pv.id = v_variant_id
    for update of pv;

    if not found or not v_variant.variant_active or v_variant.product_status <> 'active' then
      raise exception 'Product variant % is unavailable', v_variant_id;
    end if;

    if v_variant.stock_qty < v_qty then
      raise exception 'Insufficient stock for % (Size %)', v_variant.product_name, v_variant.size;
    end if;

    v_subtotal := v_subtotal + (v_variant.price_ngn * v_qty);
  end loop;

  -- 3. Insert order
  insert into orders (
    order_code,
    access_token_hash,
    idempotency_key,
    customer_name,
    customer_phone,
    delivery_area,
    delivery_address,
    order_note,
    subtotal_ngn,
    delivery_fee_ngn,
    total_ngn,
    status
  ) values (
    p_order_code,
    p_access_token_hash,
    p_idempotency_key,
    p_customer_name,
    p_customer_phone,
    p_delivery_area,
    p_delivery_address,
    p_order_note,
    v_subtotal,
    greatest(0, p_delivery_fee_ngn),
    v_subtotal + greatest(0, p_delivery_fee_ngn),
    'pending_whatsapp'
  )
  returning id into v_order_id;

  -- 4. Decrement stock and insert snapshots
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant_id := (v_item->>'variant_id')::uuid;
    v_qty := (v_item->>'quantity')::integer;

    select
      pv.id as variant_id,
      pv.product_id,
      pv.size,
      pv.color_name,
      p.name as product_name,
      p.price_ngn
    into v_variant
    from product_variants pv
    join products p on p.id = pv.product_id
    where pv.id = v_variant_id;

    update product_variants
    set stock_qty = stock_qty - v_qty
    where id = v_variant_id;

    insert into order_items (
      order_id,
      product_id,
      variant_id,
      product_name_snapshot,
      size_snapshot,
      color_snapshot,
      unit_price_ngn_snapshot,
      quantity
    ) values (
      v_order_id,
      v_variant.product_id,
      v_variant.variant_id,
      v_variant.product_name,
      v_variant.size,
      v_variant.color_name,
      v_variant.price_ngn,
      v_qty
    );
  end loop;

  return query select
    v_order_id,
    p_order_code,
    v_subtotal,
    greatest(0, p_delivery_fee_ngn),
    v_subtotal + greatest(0, p_delivery_fee_ngn),
    false;
end;
$$;
