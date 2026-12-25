-- =====================================================================
-- Es Coklat Kabar Baik — Supabase Schema, RLS Policies & Seed Data
-- Paste seluruh file ini ke Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Tabel Products
create table if not exists public.products (
  id text primary key,
  name text not null,
  price integer not null check (price >= 0),
  category text not null default 'Signature Menu',
  short_description text not null default '',
  description text not null default '',
  best_for text not null default 'Everyday drink',
  taste_profile text not null default 'Smooth chocolate',
  size text not null default 'Regular',
  topping text not null default '-',
  serving text not null default 'Cold / Ice',
  image text not null default '/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png',
  gallery text[] not null default array[]::text[],
  available boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 2. Tabel Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  source text not null check (source in ('online', 'pos')),
  order_type text not null check (order_type in ('dine_in', 'takeaway')) default 'takeaway',
  customer_name text not null default 'Walk-in Customer',
  notes text not null default '',
  payment_method text not null check (payment_method in ('tunai', 'qris', 'transfer', 'belum_bayar')) default 'belum_bayar',
  payment_amount integer not null default 0,
  change_amount integer not null default 0,
  total_amount integer not null check (total_amount >= 0),
  status text not null check (status in ('pending', 'preparing', 'completed', 'cancelled')) default 'pending',
  created_at timestamptz not null default now()
);

-- 3. Tabel Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id) on update cascade,
  product_name text not null,
  unit_price integer not null check (unit_price >= 0),
  qty integer not null check (qty > 0),
  subtotal integer not null check (subtotal >= 0)
);

-- 4. Tabel Reviews
create table if not exists public.store_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  name text not null,
  email text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Enable Row Level Security (RLS)
-- =====================================================================
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_reviews enable row level security;

-- Products: publik boleh baca, admin (authenticated) boleh kelola semua
drop policy if exists "Public can view products" on public.products;
create policy "Public can view products"
  on public.products for select
  using (true);

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

-- Orders: hanya admin yang bisa akses langsung; order publik lewat RPC create_online_order
drop policy if exists "Public can create online orders" on public.orders;
drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

-- Order Items: hanya admin yang bisa akses langsung; order publik lewat RPC create_online_order
drop policy if exists "Public can insert order items" on public.order_items;
drop policy if exists "Admins manage order items" on public.order_items;
create policy "Admins manage order items"
  on public.order_items for all
  to authenticated
  using (true)
  with check (true);

-- Reviews: publik boleh baca & tambah ulasan, admin boleh kelola
drop policy if exists "Public can view reviews" on public.store_reviews;
create policy "Public can view reviews"
  on public.store_reviews for select
  using (true);

drop policy if exists "Public can add reviews" on public.store_reviews;
create policy "Public can add reviews"
  on public.store_reviews for insert
  with check (true);

drop policy if exists "Admins manage reviews" on public.store_reviews;
create policy "Admins manage reviews"
  on public.store_reviews for all
  to authenticated
  using (true)
  with check (true);

-- =====================================================================
-- Explicit Privileges (wajib untuk project Supabase terbaru)
-- =====================================================================
grant usage on schema public to anon, authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;

-- Tutup kolom email agar tidak bisa di-scrape publik
grant select (id, product_id, name, rating, comment, created_at) on public.store_reviews to anon;
grant select on public.store_reviews to authenticated;
grant insert on public.store_reviews to anon, authenticated;
grant update, delete on public.store_reviews to authenticated;

-- =====================================================================
-- RPC Aman untuk Order Online (harga dihitung ulang di server)
-- =====================================================================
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

  v_order_code := 'EC-' || lpad((floor(random() * 90000) + 10000)::text, 5, '0');

  insert into public.orders (
    order_code, source, order_type, customer_name, notes,
    payment_method, payment_amount, change_amount, total_amount, status
  )
  values (
    v_order_code, 'online', v_order_type, v_customer_name, v_notes,
    'belum_bayar', 0, 0, v_total, 'pending'
  )
  returning id, created_at into v_order_id, v_created_at;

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

-- =====================================================================
-- Aktifkan Realtime pada tabel orders
-- =====================================================================
alter publication supabase_realtime add table public.orders;

-- =====================================================================
-- Seed Data Produk Awal
-- =====================================================================
insert into public.products (
  id, name, price, category, short_description, description,
  best_for, taste_profile, size, topping, serving, image, gallery, available, sort_order
) values
(
  'original',
  'Original Chocolate',
  12000,
  'Signature Menu',
  'Classic chocolate drink with a smooth, comforting taste. Simple recipe, genuine feel.',
  'Original Chocolate adalah varian klasik dengan rasa cokelat yang halus, sederhana, dan menenangkan. Cocok untuk dinikmati kapan saja.',
  'Everyday drink, chill time',
  'Smooth, classic, comforting',
  'Regular',
  '-',
  'Cold / Ice',
  '/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png',
  array['/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png', '/images/Gemini_Generated_Image_u2yx1ou2yx1ou2yx.png', '/images/Gemini_Generated_Image_4627r04627r04627.png'],
  true,
  1
),
(
  'oreo',
  'Oreo Chocolate',
  15000,
  'Signature Menu',
  'Rich chocolate blended with Oreo flavour. Fun, sweet, and satisfying.',
  'Oreo Chocolate adalah varian cokelat creamy dengan sentuhan rasa Oreo yang manis dan dessert-like. Cocok untuk kamu yang suka cokelat dengan twist yang fun.',
  'Sweet tooth, dessert vibe',
  'Rich, creamy, Oreo twist',
  'Regular',
  'Oreo Crumbs',
  'Cold / Ice',
  '/images/Gemini_Generated_Image_3cjk7f3cjk7f3cjk.png',
  array['/images/Gemini_Generated_Image_3cjk7f3cjk7f3cjk.png', '/images/Gemini_Generated_Image_4627r04627r04627.png', '/images/Gemini_Generated_Image_9m8thz9m8thz9m8t.png'],
  true,
  2
),
(
  'cheese',
  'Cheese Chocolate',
  15000,
  'Signature Menu',
  'Creamy chocolate with a cheesy note—sweet and savory in one cup.',
  'Cheese Chocolate adalah perpaduan cokelat creamy dengan rasa keju yang lembut. Hasilnya sweet–salty, cocok buat kamu yang suka aftertaste gurih tapi tetap manis.',
  'Sweet-salty lovers, creamy finish',
  'Chocolate creamy + cheesy note',
  'Regular',
  'Cheese Foam / Cheese',
  'Cold / Ice',
  '/images/Gemini_Generated_Image_g9td01g9td01g9td.png',
  array['/images/Gemini_Generated_Image_g9td01g9td01g9td.png', '/images/Gemini_Generated_Image_9m8thz9m8thz9m8t.png', '/images/Gemini_Generated_Image_u2yx1ou2yx1ou2yx.png'],
  true,
  3
)
on conflict (id) do nothing;
