// Keranjang belanja ringan berbasis localStorage + Checkout via WhatsApp
(function () {
  const STORAGE_KEY = "eckb_cart_v1";
  const WA_NUMBER = "62895361066847";

  function formatRupiah(amount) {
    return "IDR " + Number(amount || 0).toLocaleString("en-US");
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan jika storage penuh / diblokir browser
    }
  }

  function getCatalog() {
    return window.dataProdukSignature || {};
  }

  function injectDrawerAndToast() {
    if (!document.getElementById("drawerKeranjang")) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = `
        <div
          class="offcanvas offcanvas-end drawer-keranjang"
          tabindex="-1"
          id="drawerKeranjang"
          aria-labelledby="judulDrawerKeranjang"
        >
          <div class="offcanvas-header">
            <h5 class="offcanvas-title" id="judulDrawerKeranjang">Your Order</h5>
            <button
              type="button"
              class="btn-close shadow-none"
              data-bs-dismiss="offcanvas"
              aria-label="Close"
            ></button>
          </div>
          <div class="offcanvas-body" id="isiDrawerKeranjang"></div>
        </div>
        <div class="toast-keranjang" id="toastKeranjang" role="status" aria-live="polite">
          <i class="bi bi-check2"></i>
          <span id="teksToastKeranjang"></span>
        </div>
      `;
      while (wrapper.firstElementChild) {
        document.body.appendChild(wrapper.firstElementChild);
      }
    }
  }

  AppUtils.onReady(() => {
    injectDrawerAndToast();

    let cart = loadCart();
    let toastTimer = null;

    const drawerEl = document.getElementById("drawerKeranjang");
    const drawerBody = document.getElementById("isiDrawerKeranjang");
    const toastEl = document.getElementById("toastKeranjang");
    const toastText = document.getElementById("teksToastKeranjang");

    function totalItems() {
      return cart.reduce((sum, item) => sum + item.qty, 0);
    }

    function totalPrice() {
      const catalog = getCatalog();
      return cart.reduce((sum, item) => {
        const prod = catalog[item.id];
        return sum + (prod ? prod.hargaAngka * item.qty : 0);
      }, 0);
    }

    function showToast(message) {
      if (!toastEl || !toastText) return;
      toastText.textContent = message;
      toastEl.classList.add("tampil");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove("tampil");
      }, 2200);
    }

    function updateBadges() {
      const count = totalItems();
      document.querySelectorAll(".badge-keranjang").forEach((badge) => {
        badge.textContent = count;
        badge.classList.toggle("tampil", count > 0);
      });
    }

    function renderDrawer() {
      if (!drawerBody) return;
      const catalog = getCatalog();

      // Bersihkan ID yang tidak ada di katalog
      cart = cart.filter((item) => Boolean(catalog[item.id]) && item.qty > 0);
      saveCart(cart);
      updateBadges();

      if (!cart.length) {
        drawerBody.innerHTML = `
          <div class="keranjang-kosong">
            <i class="bi bi-bag"></i>
            <p>Your order bag is empty.<br />Add a drink to get started.</p>
          </div>
        `;
        return;
      }

      const itemsHtml = cart
        .map((item) => {
          const prod = catalog[item.id];
          const subtotal = prod.hargaAngka * item.qty;
          return `
            <div class="item-keranjang">
              <img class="thumb-keranjang" src="${prod.urlGambarProduk}" alt="${prod.namaProduk}" />
              <div class="detail-item-keranjang">
                <div class="nama-item-keranjang">${prod.namaProduk}</div>
                <div class="harga-item-keranjang">${formatRupiah(subtotal)}</div>
                <div class="kontrol-qty">
                  <button type="button" class="tombol-qty" data-cart-dec="${item.id}" aria-label="Kurangi jumlah">−</button>
                  <span class="nilai-qty">${item.qty}</span>
                  <button type="button" class="tombol-qty" data-cart-inc="${item.id}" aria-label="Tambah jumlah">+</button>
                </div>
              </div>
              <button type="button" class="tombol-hapus-item" data-cart-remove="${item.id}" aria-label="Hapus item">
                <i class="bi bi-x"></i>
              </button>
            </div>
          `;
        })
        .join("");

      const namaLama = document.getElementById("inputNamaPemesan")?.value || "";
      const catatanLama = document.getElementById("inputCatatanPesanan")?.value || "";

      drawerBody.innerHTML = `
        <div class="daftar-item-keranjang">${itemsHtml}</div>
        <div class="footer-keranjang">
          <input
            type="text"
            class="input-keranjang"
            id="inputNamaPemesan"
            placeholder="Your name (optional)"
            value="${escapeHtml(namaLama)}"
          />
          <textarea
            class="input-keranjang"
            id="inputCatatanPesanan"
            rows="2"
            placeholder="Notes, e.g. less ice, less sugar (optional)"
          >${escapeHtml(catatanLama)}</textarea>

          <div class="baris-total-keranjang">
            <span class="label-total">Total</span>
            <span class="nilai-total">${formatRupiah(totalPrice())}</span>
          </div>

          <button type="button" class="tombol-checkout-wa" id="btnCheckoutWa">
            <i class="bi bi-whatsapp"></i> Checkout via WhatsApp
          </button>
          <button type="button" class="tombol-kosongkan" id="btnKosongkanKeranjang">
            Clear Order
          </button>
        </div>
      `;
    }

    function addToCart(productId) {
      const catalog = getCatalog();
      const prod = catalog[productId];
      if (!prod) return;

      const existing = cart.find((item) => item.id === productId);
      if (existing) existing.qty += 1;
      else cart.push({ id: productId, qty: 1 });

      saveCart(cart);
      renderDrawer();
      showToast(`${prod.namaProduk} added to order`);
    }

    function changeQty(productId, delta) {
      const idx = cart.findIndex((item) => item.id === productId);
      if (idx === -1) return;
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      saveCart(cart);
      renderDrawer();
    }

    function removeItem(productId) {
      cart = cart.filter((item) => item.id !== productId);
      saveCart(cart);
      renderDrawer();
    }

    function checkoutViaWhatsApp() {
      const catalog = getCatalog();
      if (!cart.length) return;

      const nama = document.getElementById("inputNamaPemesan")?.value.trim() || "";
      const catatan = document.getElementById("inputCatatanPesanan")?.value.trim() || "";

      const lines = ["Halo Es Coklat Kabar Baik, saya mau pesan:"];
      cart.forEach((item) => {
        const prod = catalog[item.id];
        if (!prod) return;
        const subtotal = formatRupiah(prod.hargaAngka * item.qty);
        lines.push(`- ${prod.namaProduk} x${item.qty} (${subtotal})`);
      });
      lines.push(`Total: ${formatRupiah(totalPrice())}`);
      if (nama) lines.push(`Nama: ${nama}`);
      if (catatan) lines.push(`Catatan: ${catatan}`);

      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener");
    }

    function openDrawer() {
      if (!drawerEl || !window.bootstrap) return;
      renderDrawer();
      bootstrap.Offcanvas.getOrCreateInstance(drawerEl).show();
    }

    // Global delegated event listener
    document.addEventListener("click", (event) => {
      const addBtn = event.target.closest("[data-add-cart]");
      if (addBtn) {
        const id = addBtn.getAttribute("data-add-cart");
        if (id) addToCart(id);
        return;
      }

      const openBtn = event.target.closest("[data-open-cart]");
      if (openBtn) {
        openDrawer();
        return;
      }

      const incBtn = event.target.closest("[data-cart-inc]");
      if (incBtn) {
        changeQty(incBtn.getAttribute("data-cart-inc"), 1);
        return;
      }

      const decBtn = event.target.closest("[data-cart-dec]");
      if (decBtn) {
        changeQty(decBtn.getAttribute("data-cart-dec"), -1);
        return;
      }

      const remBtn = event.target.closest("[data-cart-remove]");
      if (remBtn) {
        removeItem(remBtn.getAttribute("data-cart-remove"));
        return;
      }

      if (event.target.closest("#btnCheckoutWa")) {
        checkoutViaWhatsApp();
        return;
      }

      if (event.target.closest("#btnKosongkanKeranjang")) {
        cart = [];
        saveCart(cart);
        renderDrawer();
      }
    });

    // Initial render
    renderDrawer();
  });
})();
