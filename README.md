# Es Coklat Kabar Baik — Storefront & Admin POS

Aplikasi web terpadu untuk **Es Coklat Kabar Baik** (Pekalongan Town Square) yang dibangun dengan **React + Vite + TypeScript** dan siap terhubung ke **Supabase** (Auth, Database PostgreSQL, Realtime Orders, & Row Level Security).

## Fitur Utama

### Storefront (`/` & `/produk/:slug`)
- **Desain Editorial Minimalis:** Palet warna hangat (`#fdfcf8`, `#3e2b26`, `#a91f23`), Playfair Display + Lato, animasi scroll reveal halus, scrollspy navbar, dan gallery lightbox interaktif.
- **Quick View & Detail Produk:** Thumbnail switcher, tab deskripsi/info/ulasan, dan status **Sold Out** yang otomatis tersinkron dengan panel Admin.
- **Keranjang Belanja (`CartDrawer`):** Tersimpan di `localStorage`, pilihan *Takeaway / Dine-in*, tombol **`Place Order`** (masuk real-time ke antrean `/admin` + kode pesanan `EC-xxx`) serta opsi **`Order via WhatsApp`**.

### Admin & Kasir POS (`/admin`)
- **Login Aman:** Menggunakan **Supabase Auth** saat `.env.local` terkonfigurasi, atau **Mode Lokal (Demo)** otomatis (`admin@escoklat.id` / `admin123`) untuk uji coba langsung.
- **Orders (Antrean Real-Time):** Terima pesanan online & POS, filter status (`Pending`, `Diproses`, `Selesai`, `Batal`), dan cetak struk.
- **POS Kasir (Walk-in):** Input pesanan cepat, pilih metode bayar (**Tunai / QRIS / Transfer**), tombol uang cepat (*Pas / 20K / 50K / 100K*), hitung kembalian otomatis, dan **cetak struk thermal** (`window.print()`).
- **Kelola Menu:** Edit harga, tambah menu baru, dan toggle **Tersedia / Habis** yang langsung berefek di storefront.
- **Laporan:** Ringkasan omzet, total order, cup terjual, menu terlaris, riwayat transaksi, dan **Export CSV**.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka:
- Storefront: `http://localhost:5173/`
- Admin & POS: `http://localhost:5173/admin`

*(Tanpa konfigurasi Supabase, aplikasi otomatis berjalan dalam **Local Demo Mode** dan tetap sinkron antar tab browser — cocok untuk mencoba seluruh alur pesanan dari `/` ke `/admin`!)*

## Menghubungkan ke Supabase (Mode Live / Produksi)

1. Buat project baru gratis di [Supabase](https://supabase.com/).
2. Buka **SQL Editor**, paste seluruh isi [`supabase/schema.sql`](supabase/schema.sql), lalu klik **Run**.
3. Buka **Authentication → Users → Add user** dan buat 1 akun admin (Email + Password).
4. Salin `.env.example` menjadi `.env.local`, lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari **Project Settings → API**.
5. Restart `npm run dev` — badge di `/admin` otomatis berubah menjadi **Supabase Live**.
