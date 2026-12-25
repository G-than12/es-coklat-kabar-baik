-- =====================================================================
-- Es Coklat Kabar Baik — Security Patch (#1 Email Privacy & #2 Server RPC)
-- Jalankan file ini di Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Tutup kebocoran email pada store_reviews untuk user publik (anon)
revoke select on public.store_reviews from anon;
grant select (id, product_id, name, rating, comment, created_at)
  on public.store_reviews to anon;

-- 2. Tutup celah manipulasi harga & bug INSERT+RETURNING pada orders/order_items
drop policy if exists "Public can create online orders" on public.orders;
drop policy if exists "Public can insert order items" on public.order_items;
revoke insert on public.orders from anon;
revoke insert on public.order_items from anon;

-- 3. Fungsi RPC aman untuk membuat order online (harga dihitung 100% di server)
create or replace function public.create_online_order(
  p_order_type text,
  p_customer_name text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_type text := coalesce(p_order_type, 'takeaway');
  v_customer_name text := left(coalesce(nullif(trim(p_customer_name), ''), 'Customer'), 80);
  v_notes text := left(coalesce(trim(p_notes), ''), 300);
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_total integer := 0;
  v_order_id uuid;
  v_order_code text;
  v_created_at timestamptz;
  v_result_items jsonb := '[]'::jsonb;
begin
  if v_order_type not in ('dine_in', 'takeaway') then
    raise exception 'Tipe pesanan tidak valid.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang pesanan masih kosong.';
  end if;

  if jsonb_array_length(p_items) > 30 then
    raise exception 'Jumlah jenis item melebihi batas.';
  end if;

  -- Pass 1: Validasi produk & hitung total di server
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item->>'qty')::integer, 0);
    if v_qty < 1 or v_qty > 99 then
      raise exception 'Jumlah item harus antara 1 sampai 99.';
    end if;

    select id, name, price, available
      into v_prod
      from public.products
      where id = v_item->>'productId';

    if not found then
      raise exception 'Produk tidak ditemukan: %', coalesce(v_item->>'productId', '');
    end if;

    if not v_prod.available then
      raise exception 'Maaf, % sedang habis.', v_prod.name;
    end if;

    v_total := v_total + (v_prod.price * v_qty);
  end loop;

  -- Buat kode order unik
  v_order_code := 'EC-' || lpad((floor(random() * 90000) + 10000)::text, 5, '0');

  -- Simpan order induk (terkunci online / pending / belum_bayar)
  insert into public.orders (
    order_code, source, order_type, customer_name, notes,
    payment_method, payment_amount, change_amount, total_amount, status
  )
  values (
    v_order_code, 'online', v_order_type, v_customer_name, v_notes,
    'belum_bayar', 0, 0, v_total, 'pending'
  )
  returning id, created_at into v_order_id, v_created_at;

  -- Pass 2: Simpan item order menggunakan harga resmi dari tabel products
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'qty')::integer;

    select id, name, price
      into v_prod
      from public.products
      where id = v_item->>'productId';

    insert into public.order_items (
      order_id, product_id, product_name, unit_price, qty, subtotal
    )
    values (
      v_order_id, v_prod.id, v_prod.name, v_prod.price, v_qty, v_prod.price * v_qty
    );

    v_result_items := v_result_items || jsonb_build_array(
      jsonb_build_object(
        'productId', v_prod.id,
        'productName', v_prod.name,
        'unitPrice', v_prod.price,
        'qty', v_qty,
        'subtotal', v_prod.price * v_qty
      )
    );
  end loop;

  return jsonb_build_object(
    'id', v_order_id,
    'orderCode', v_order_code,
    'source', 'online',
    'orderType', v_order_type,
    'customerName', v_customer_name,
    'notes', v_notes,
    'paymentMethod', 'belum_bayar',
    'paymentAmount', 0,
    'changeAmount', 0,
    'totalAmount', v_total,
    'status', 'pending',
    'items', v_result_items,
    'createdAt', v_created_at
  );
end;
$$;

grant execute on function public.create_online_order(text, text, text, jsonb) to anon, authenticated;
