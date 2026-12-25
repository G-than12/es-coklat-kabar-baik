// Unified Quick View controller (dipakai di landing page & halaman produk)
(function () {
  function bindQuickView(config) {
    const judul = document.getElementById(config.judulId);
    const gambar = document.getElementById(config.gambarId);
    const isi = document.getElementById(config.isiId);
    const tautan = document.getElementById(config.tautanId);
    if (!judul || !gambar || !isi || !tautan) return;

    document.addEventListener("click", (event) => {
      const tombol = event.target.closest(config.triggerSelector);
      if (!tombol) return;

      const kode = tombol.getAttribute(config.dataAttr);
      const data = (window.dataProdukSignature || {})[kode];
      if (!data) return;

      judul.textContent = data.namaProduk;
      gambar.src = data.urlGambarProduk;
      gambar.alt = data.namaProduk;
      isi.innerHTML = data.ringkasanHtml;
      tautan.href = data.urlHalamanProduk;
    });
  }

  AppUtils.onReady(() => {
    // Landing page modal
    bindQuickView({
      triggerSelector: ".tombol-quickview",
      dataAttr: "data-produk",
      judulId: "judulQuickView",
      gambarId: "gambarQuickView",
      isiId: "isiQuickView",
      tautanId: "linkProduk",
    });

    // Product detail page (related products) modal
    bindQuickView({
      triggerSelector: ".tombol-quick-view",
      dataAttr: "data-id-produk",
      judulId: "judulModalQuickView",
      gambarId: "gambarModalQuickView",
      isiId: "isiModalQuickView",
      tautanId: "tautanKeHalamanProduk",
    });
  });
})();
