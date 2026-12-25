# Es Coklat Kabar Baik

Website landing page dan katalog produk untuk **Es Coklat Kabar Baik** (Pekalongan Town Square). Dibangun dengan HTML5, CSS3 modular, Bootstrap 5, dan Vanilla JavaScript dengan gaya editorial minimalis.

## Fitur

- **Landing Page Editorial:** Hero section, filosofi brand, menu signature, galeri foto, testimoni pelanggan, dan formulir kontak.
- **Quick View Modal:** Pratinjau cepat tiap varian produk (Original, Oreo, Cheese Chocolate) yang tersinkronisasi dari satu sumber data (`produk-signature.js`), lengkap dengan tombol *Add to Order*.
- **Keranjang Mini & Checkout WhatsApp:** Tambah produk dari modal *Quick View* atau halaman detail produk, atur jumlah (`−` / `+`), isi nama & catatan opsional, tersimpan otomatis di `localStorage`, lalu *Checkout via WhatsApp* dengan rekap pesanan & total harga otomatis.
- **Gallery Lightbox:** Klik foto pada galeri untuk memperbesar dengan dukungan navigasi tombol & keyboard (`Esc`, `←`, `→`).
- **Halaman Detail Produk:** Halaman terpisah untuk masing-masing menu lengkap dengan thumbnail switcher, tab informasi, produk terkait, tombol *Order via WhatsApp* otomatis terisi, dan form ulasan pelanggan.
- **Navigasi Interaktif & Favicon:** Sticky header yang menyusut saat scroll, active nav highlight (*scrollspy*), scroll progress bar tipis, tombol *back to top*, animasi *scroll reveal* halus, serta favicon SVG khusus (`images/favicon.svg`).
- **Validasi Form:** Validasi sisi klien pada formulir kontak dan ulasan pelanggan dengan pesan status yang jelas.

## Struktur Proyek

```text
COKLAT/
├── index.html
├── produk-original.html
├── produk-oreo.html
├── produk-cheese.html
├── images/
│   └── favicon.svg
└── assets/
    ├── css/
    │   ├── 00-variables.css        # Design tokens & variabel CSS global
    │   ├── 01-base.css             # Typography, scroll reveal & reduced-motion
    │   ├── 10-buttons.css          # Komponen tombol bersama
    │   ├── 20-product-detail.css   # Styling halaman detail produk
    │   ├── 25-cart.css             # Drawer keranjang, badge & toast
    │   ├── 30-tabs.css             # Tab informasi produk
    │   ├── 40-related-products.css # Produk terkait & modal produk
    │   ├── 50-reviews.css          # Form & rating ulasan
    │   ├── 90-responsive.css       # Breakpoint halaman produk
    │   └── landing/                # Stylesheet khusus landing page
    │       ├── layout.css
    │       ├── signature.css
    │       ├── gallery.css
    │       ├── testimonials.css
    │       └── contact.css
    └── js/
        ├── 00-no-js.js             # Toggle class no-js -> js
        ├── core/
        │   └── utils.js            # Helper validasi email, delay & onReady
        ├── data/
        │   └── produk-signature.js # Single source of truth data produk
        └── features/
            ├── header.js           # Shrink header, scrollspy, progress & reveal
            ├── quick-view.js       # Modal Quick View terpadu (landing & produk)
            ├── cart.js             # Keranjang localStorage & checkout WhatsApp
            ├── gallery-lightbox.js # Lightbox galeri foto
            ├── contact-form.js     # Validasi & simulasi kirim form kontak
            ├── review-form.js      # Validasi & simulasi kirim form ulasan
            └── thumbnail-switcher.js
```

## Cara Menjalankan

Proyek ini adalah website statis tanpa proses build. Cukup buka `index.html` langsung di browser, atau jalankan menggunakan server lokal (misalnya ekstensi **Live Server** di VS Code).
