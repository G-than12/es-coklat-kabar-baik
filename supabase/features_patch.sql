-- =====================================================================
-- Es Coklat Kabar Baik — Patch Fitur #4 (Contact) & #5 (Storage Bucket)
-- Jalankan file ini di Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Tabel Pesan Contact dari Storefront (/)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Public can send contact messages" on public.contact_messages;
create policy "Public can send contact messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (char_length(trim(name)) > 0 and char_length(trim(message)) > 0);

drop policy if exists "Admins manage contact messages" on public.contact_messages;
create policy "Admins manage contact messages"
  on public.contact_messages for all
  to authenticated
  using (true)
  with check (true);

grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

-- 2. Supabase Storage Bucket untuk Foto Menu (menu-images)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-images',
  'menu-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Public can view menu images" on storage.objects;
create policy "Public can view menu images"
  on storage.objects for select
  using (bucket_id = 'menu-images');

drop policy if exists "Admins can upload menu images" on storage.objects;
create policy "Admins can upload menu images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'menu-images');

drop policy if exists "Admins can update menu images" on storage.objects;
create policy "Admins can update menu images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'menu-images')
  with check (bucket_id = 'menu-images');

drop policy if exists "Admins can delete menu images" on storage.objects;
create policy "Admins can delete menu images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'menu-images');
