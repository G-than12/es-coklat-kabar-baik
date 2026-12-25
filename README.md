<div align="center">

# Es Coklat Kabar Baik

*Classic Taste, Good News.*

Aplikasi web terpadu **Storefront & Sistem Kasir POS** untuk **Es Coklat Kabar Baik** (Alun-Alun Pekalongan) — dibangun dengan React 19, Vite 6, TypeScript, Supabase, dan Vercel.

[![Live Storefront](https://img.shields.io/badge/Live-Storefront-3E2B26?style=for-the-badge&labelColor=A91F23)](https://es-coklat-kabar-baik.vercel.app)
[![Admin & POS](https://img.shields.io/badge/Panel-Admin_%26_POS-3E2B26?style=for-the-badge&labelColor=A57865)](https://es-coklat-kabar-baik.vercel.app/admin)
[![React 19](https://img.shields.io/badge/React-19-3E2B26?style=for-the-badge&logo=react&logoColor=FDFCF8)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3E2B26?style=for-the-badge&logo=typescript&logoColor=FDFCF8)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%26_Auth-3E2B26?style=for-the-badge&logo=supabase&logoColor=FDFCF8)](https://supabase.com)

<br />

<img src="public/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png" alt="Original Chocolate — Es Coklat Kabar Baik" width="240" />
&nbsp;&nbsp;
<img src="public/images/Gemini_Generated_Image_3cjk7f3cjk7f3cjk.png" alt="Oreo Chocolate — Es Coklat Kabar Baik" width="240" />
&nbsp;&nbsp;
<img src="public/images/Gemini_Generated_Image_g9td01g9td01g9td.png" alt="Cheese Chocolate — Es Coklat Kabar Baik" width="240" />

</div>

---

## Ringkasan Proyek

Berawal dari website statis HTML (tersimpan di branch [`legacy-html`](https://github.com/G-than12/es-coklat-kabar-baik/tree/legacy-html)), proyek ini ditulis ulang menjadi satu aplikasi web produksi yang menghubungkan **katalog publik pelanggan** dengan **operasional kasir harian & laporan penjualan** secara real-time.

| Akses | URL |
| :--- | :--- |
| **Storefront Publik** | [`https://es-coklat-kabar-baik.vercel.app`](https://es-coklat-kabar-baik.vercel.app) |
| **Admin & POS Kasir** | [`https://es-coklat-kabar-baik.vercel.app/admin`](https://es-coklat-kabar-baik.vercel.app/admin) |
| **Contoh Detail Menu** | [`https://es-coklat-kabar-baik.vercel.app/produk/oreo`](https://es-coklat-kabar-baik.vercel.app/produk/oreo) |

---

## Fitur Utama

### Storefront (`/` & `/produk/:slug`)
- **Desain Editorial Minimalis:** Palet krem hangat (`#fdfcf8`) & cokelat tua (`#3e2b26`) dengan tipografi *Playfair Display* + *Lato*, favicon SVG custom, scrollspy navbar, animasi scroll reveal (`prefers-reduced-motion` friendly), dan footer editorial.
- **Katalog & Galeri Interaktif:** Kartu menu dengan sinkronisasi status **Tersedia / Sold Out** langsung dari panel Admin, Quick View modal, dan Gallery Lightbox dengan caption.
- **Detail Produk (`/produk/:slug`):** Galeri thumbnail switcher, efek hover halus, tab deskripsi/spesifikasi/ulasan pelanggan (`store_reviews` terhubung ke Supabase).
- **Keranjang Belanja (`CartDrawer`):** Persisten di `localStorage`, pilihan *Takeaway* / *Dine-in*, catatan pesanan, dan dual checkout:
  - **`Place Order`** → Masuk real-time ke antrean `/admin` melalui PostgreSQL RPC `create_online_order` (kode pesanan `EC-xxx`).
  - **`Order via WhatsApp`** → Format pesan otomatis menuju nomor outlet (`+62 895-3610-66847`).
- **Form Contact Terhubung Cloud:** Pesan pengunjung tersimpan langsung ke tabel `contact_messages` di Supabase dan muncul di tab **Pesan** pada `/admin`.

### Admin & POS Kasir (`/admin` — Lazy-Loaded)
- **Orders (Antrean Real-Time):** Filter status (`Pending`, `Diproses`, `Selesai`, `Batal`), paginasi *Load More* (10 transaksi per batch), pelunasan inline (`Tunai / QRIS / Transfer` + *Set Bayar*), toast + bunyi chime opsional saat order online baru masuk.
- **POS Kasir (Walk-in):** Grid kartu menu seragam, pilihan tipe pesanan, metode bayar (**Tunai / QRIS / Transfer**), tombol uang cepat (*Pas / 20K / 50K / 100K*), hitung kembalian otomatis, checkbox konfirmasi pembayaran diterima sebelum simpan, serta modal struk scrollable tanpa scrollbar mencolok yang siap cetak thermal **80mm** (`window.print()`).
- **Kelola Menu:** Tambah menu baru, edit nama/harga/deskripsi/foto, hapus menu aman (menjaga integritas riwayat transaksi), toggle **Tersedia / Habis**, dan upload foto langsung ke **Supabase Storage** (`menu-images`).
- **Pesan Masuk:** Inbox pesan form Contact dengan badge belum dibaca, tombol tandai dibaca, dan hapus.
- **Laporan Penjualan:** Ringkasan omzet, total order, cup terjual, menu terlaris, filter rentang tanggal (*Hari Ini / 7 Hari / Semua*), filter & rincian metode pembayaran, serta **Export CSV**.
- **Akun & Password Recovery:** Dropdown avatar admin (`email`, `Lupa Password`, `Logout`). Alur reset password mengirimkan `redirectTo` ke `/admin` dan menampilkan form **Password Baru** otomatis saat event `PASSWORD_RECOVERY` terdeteksi.

---

## Alur Data & Arsitektur

```mermaid
flowchart LR
  subgraph Client["Pelanggan (Storefront)"]
    A["/ & /produk/:slug"] --> B["CartDrawer"]
  end

  subgraph Admin["Internal (/admin)"]
    P["POS Kasir"] --> V["Verifikasi Bayar & Struk 80mm"]
    O["Orders, Menu, Pesan, Laporan"]
  end

  subgraph Supa["Supabase Cloud"]
    RPC["RPC: create_online_order\n(harga dihitung server)"]
    DB[("PostgreSQL + RLS\nproducts · orders · order_items\nstore_reviews · contact_messages")]
    ST["Storage Bucket\nmenu-images"]
    AU["Auth\n(Sign-Up publik OFF)"]
  end

  B -->|"Place Order"| RPC
  RPC --> DB
  DB -->|"Realtime Channel"| O
  V --> DB
  O <--> ST
  O <--> AU
```

---

## Design System

Seluruh tampilan Storefront dan Admin menggunakan token yang sama dari [`src/styles/variables.css`](src/styles/variables.css):

| Token | Nilai | Kegunaan |
| :--- | :--- | :--- |
| `--warna-latar` | `#fdfcf8` | Latar utama krem hangat |
| `--warna-latar-sekunder` | `#faf9f6` | Latar kartu & section halus |
| `--warna-judul` | `#3e2b26` | Judul editorial & tombol solid |
| `--warna-teks` | `#4a4a4a` | Teks isi |
| `--warna-merah-brand` | `#a91f23` | Topbar promo & aksen utama |
| `--warna-aksen` | `#a57865` | Aksen cokelat hangat / metadata |
| `--warna-garis` | `#e5e5e5` | Hairline border |
| `--radius-kartu` | `18px` | Sudut kartu lembut |
| `--ease-halus` | `cubic-bezier(0.22, 1, 0.36, 1)` | Transisi & animasi |

---

## Keamanan (Production Hardening)

Patch keamanan di [`supabase/security_patch.sql`](supabase/security_patch.sql) telah diterapkan dan diverifikasi langsung pada endpoint produksi:

- **Row Level Security (RLS)** aktif di seluruh tabel.
- **Privasi Email Ulasan:** Kolom `store_reviews.email` disembunyikan dari akses `anon` melalui *column-level grant*.
- **Integritas Harga Server-Side:** Insert langsung `anon` ke `orders` & `order_items` ditutup; order online wajib lewat fungsi `security definer` **`create_online_order`** yang menghitung ulang harga dari tabel `products`.
- **Proteksi Admin:** Sign-Up publik dinonaktifkan di Supabase Auth; redirect URL dikunci ke domain produksi Vercel; hanya `VITE_SUPABASE_URL` dan publishable key (`sb_publishable_*`) yang berada di bundle client (tanpa secret key).

---

## Menjalankan Secara Lokal

### 1. Install & Jalankan
```bash
npm install
npm run dev
```
Aplikasi berjalan di `http://localhost:5173/` (Storefront) dan `http://localhost:5173/admin` (Admin & POS).

> **Catatan:** Tanpa file `.env.local`, aplikasi otomatis berjalan dalam **Local Demo Mode** (sinkron antar tab via `localStorage`) — login demo: `admin@escoklat.id` / `admin123`.

### 2. Hubungkan ke Supabase (Mode Produksi)
1. Buat project baru di [Supabase](https://supabase.com/).
2. Jalankan file SQL berikut secara berurutan di **SQL Editor**:
   - [`supabase/schema.sql`](supabase/schema.sql) — Tabel inti, RLS, Realtime & data seed.
   - [`supabase/security_patch.sql`](supabase/security_patch.sql) — Hardening RLS, column-level grant & RPC `create_online_order`.
   - [`supabase/features_patch.sql`](supabase/features_patch.sql) — Tabel `contact_messages` & Storage bucket `menu-images`.
3. Di **Authentication → Users**, tambahkan akun admin dan matikan **Allow new users to sign up**.
4. Di **Authentication → URL Configuration**, atur **Site URL** ke domain produksi dan tambahkan redirect URL (`https://<domain>/**`, `http://localhost:5173/**`).
5. Salin `.env.example` menjadi `.env.local` dan isi `VITE_SUPABASE_URL` serta `VITE_SUPABASE_ANON_KEY` (publishable key), lalu restart `npm run dev`.

### 3. Build Produksi
```bash
npm run build
npm run preview
```

---

## Struktur Proyek

```text
├── public/images/              # Aset produk, galeri & favicon.svg
├── supabase/
│   ├── schema.sql              # Skema inti, RLS, Realtime & seed menu
│   ├── security_patch.sql      # Hardening privasi email & RPC order online
│   └── features_patch.sql      # Tabel contact_messages & bucket menu-images
├── src/
│   ├── components/
│   │   ├── admin/              # Login, Orders, POS, Menu, Pesan, Laporan, Struk, ResetPassword
│   │   └── *.tsx               # Navbar, Topbar, CartDrawer, QuickView, Lightbox, Footer
│   ├── context/                # StoreContext (Supabase/local) & CartContext
│   ├── data/products.ts        # Info outlet, data seed & helper format/WA
│   ├── hooks/useScrollEffects.ts
│   ├── lib/                    # supabase.ts & sound.ts (chime order)
│   ├── pages/                  # HomePage, ProductDetailPage, AdminPage (lazy)
│   ├── styles/                 # Modular CSS tokens (variables.css .. admin.css)
│   └── types/store.ts
├── vercel.json                 # Konfigurasi SPA rewrite (/admin, /produk/*)
└── vite.config.ts
```

---

## Deployment

Terhubung langsung ke **Vercel** melalui GitHub (`main` → auto-deploy):

- **Application Preset:** `Vite`
- **Environment Variables:** `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` *(Production & Preview)*
- **Routing SPA:** ditangani otomatis oleh [`vercel.json`](vercel.json)

> Versi website HTML statis sebelum migrasi disimpan utuh di branch [`legacy-html`](https://github.com/G-than12/es-coklat-kabar-baik/tree/legacy-html).

---

## Lokasi & Kontak

- **Outlet:** Alun-Alun Pekalongan, Jawa Tengah
- **Home Production:** Dragon Jaya Travel — Jl. Alun-alun Utara No. 7, Keputran, Pekalongan Timur 51127
- **WhatsApp:** [+62 895-3610-66847](https://wa.me/62895361066847)
- **Email:** `escoklatkabarbaik@gmail.com`
