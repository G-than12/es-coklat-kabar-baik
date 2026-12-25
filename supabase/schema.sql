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

-- Orders: publik boleh buat pesanan baru (online), admin boleh baca/ubah/hapus
drop policy if exists "Public can create online orders" on public.orders;
create policy "Public can create online orders"
  on public.orders for insert
  to anon
  with check (source = 'online' and status = 'pending');

drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

-- Order Items: publik boleh insert item order baru, admin boleh baca/ubah/hapus
drop policy if exists "Public can insert order items" on public.order_items;
create policy "Public can insert order items"
  on public.order_items for insert
  to anon
  with check (true);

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

grant insert on public.orders to anon;
grant select, insert, update, delete on public.orders to authenticated;

grant insert on public.order_items to anon;
grant select, insert, update, delete on public.order_items to authenticated;

grant select, insert on public.store_reviews to anon, authenticated;
grant update, delete on public.store_reviews to authenticated;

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
