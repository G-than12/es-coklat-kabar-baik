import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useStore } from "../context/StoreContext";
import { formatIDR } from "../data/products";
import type { Order, OrderType, Outlet } from "../types/store";

export function CartDrawer() {
  const {
    items,
    totalPrice,
    isDrawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
    clearCart,
    checkoutWhatsApp,
  } = useCart();
  const { getProduct, createOrder } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("takeaway");
  const [outlet, setOutlet] = useState<Outlet>("pekalongan");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!isDrawerOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  async function handlePlaceOrder() {
    setErrorMsg(null);
    setSubmitting(true);
    const res = await createOrder({
      source: "online",
      outlet,
      orderType,
      customerName,
      notes,
      paymentMethod: "belum_bayar",
      items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
    });
    setSubmitting(false);

    if (!res.ok || !res.order) {
      setErrorMsg(res.message || "Gagal membuat pesanan.");
      return;
    }

    setConfirmedOrder(res.order);
    clearCart();
    setCustomerName("");
    setNotes("");
  }

  function handleClose() {
    setConfirmedOrder(null);
    setErrorMsg(null);
    closeDrawer();
  }

  return (
    <>
      <div
        className={`offcanvas-backdrop-custom ${isDrawerOpen ? "show" : ""}`}
        onClick={handleClose}
        aria-hidden="true"
      />
      <aside
        className={`drawer-keranjang ${isDrawerOpen ? "show" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Your Order"
        aria-hidden={!isDrawerOpen}
      >
        <div className="drawer-header">
          <h5 className="drawer-title">
            {confirmedOrder ? "Order Received" : "Your Order"}
          </h5>
          <button
            type="button"
            className="btn-close shadow-none"
            aria-label="Close"
            onClick={handleClose}
          />
        </div>

        <div className="drawer-body">
          {confirmedOrder ? (
            <div className="konfirmasi-order">
              <div className="ikon-sukses-order">
                <i className="bi bi-check2" />
              </div>
              <div className="kode-order-konfirmasi">
                {confirmedOrder.orderCode}
              </div>
              <p className="text-muted small mb-3">
                Pesanan kamu sudah masuk ke antrean kasir. Tunjukkan kode ini
                saat pengambilan atau konfirmasi via WhatsApp.
              </p>

              <div className="ringkasan-konfirmasi">
                {confirmedOrder.items.map((item) => (
                  <div className="baris-ringkasan" key={item.productId}>
                    <span>
                      {item.productName} × {item.qty}
                    </span>
                    <strong>{formatIDR(item.subtotal)}</strong>
                  </div>
                ))}
                <div className="baris-ringkasan total">
                  <span>Total</span>
                  <strong>{formatIDR(confirmedOrder.totalAmount)}</strong>
                </div>
              </div>

              <button
                type="button"
                className="tombol-checkout-wa mt-3"
                onClick={() => checkoutWhatsApp("", "", confirmedOrder)}
              >
                <i className="bi bi-whatsapp" /> Confirm via WhatsApp
              </button>
              <button
                type="button"
                className="tombol-kosongkan mt-2"
                onClick={() => setConfirmedOrder(null)}
              >
                New Order
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="keranjang-kosong">
              <i className="bi bi-bag" />
              <p>
                Your order bag is empty.
                <br />
                Add a drink to get started.
              </p>
            </div>
          ) : (
            <>
              <div className="daftar-item-keranjang">
                {items.map((item) => {
                  const product = getProduct(item.productId);
                  if (!product) return null;
                  return (
                    <div className="item-keranjang" key={item.productId}>
                      <img
                        className="thumb-keranjang"
                        src={product.image}
                        alt={product.name}
                      />
                      <div className="detail-item-keranjang">
                        <div className="nama-item-keranjang">{product.name}</div>
                        <div className="harga-item-keranjang">
                          {formatIDR(product.price * item.qty)}
                        </div>
                        <div className="kontrol-qty">
                          <button
                            type="button"
                            className="tombol-qty"
                            aria-label="Kurangi jumlah"
                            onClick={() => updateQty(item.productId, -1)}
                          >
                            −
                          </button>
                          <span className="nilai-qty">{item.qty}</span>
                          <button
                            type="button"
                            className="tombol-qty"
                            aria-label="Tambah jumlah"
                            onClick={() => updateQty(item.productId, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="tombol-hapus-item"
                        aria-label="Hapus item"
                        onClick={() => removeItem(item.productId)}
                      >
                        <i className="bi bi-x" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="footer-keranjang">
                <div className="pilihan-tipe-order mb-2">
                  <button
                    type="button"
                    className={`opsi-tipe ${
                      outlet === "pekalongan" ? "aktif" : ""
                    }`}
                    onClick={() => setOutlet("pekalongan")}
                  >
                    Pekalongan
                  </button>
                  <button
                    type="button"
                    className={`opsi-tipe ${
                      outlet === "batang" ? "aktif" : ""
                    }`}
                    onClick={() => setOutlet("batang")}
                  >
                    Batang
                  </button>
                </div>

                <div className="pilihan-tipe-order mb-2">
                  <button
                    type="button"
                    className={`opsi-tipe ${
                      orderType === "takeaway" ? "aktif" : ""
                    }`}
                    onClick={() => setOrderType("takeaway")}
                  >
                    Takeaway
                  </button>
                  <button
                    type="button"
                    className={`opsi-tipe ${
                      orderType === "dine_in" ? "aktif" : ""
                    }`}
                    onClick={() => setOrderType("dine_in")}
                  >
                    Dine-in
                  </button>
                </div>

                <input
                  type="text"
                  className="input-keranjang"
                  placeholder="Your name (optional)"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                <textarea
                  className="input-keranjang"
                  rows={2}
                  placeholder="Notes, e.g. less ice, less sugar (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                {errorMsg && (
                  <div className="text-danger small mb-2">{errorMsg}</div>
                )}

                <div className="baris-total-keranjang">
                  <span className="label-total">Total</span>
                  <span className="nilai-total">{formatIDR(totalPrice)}</span>
                </div>

                <button
                  type="button"
                  className="tombol-checkout-wa"
                  disabled={submitting}
                  onClick={handlePlaceOrder}
                >
                  {submitting ? "Sending..." : "Place Order"}
                </button>
                <button
                  type="button"
                  className="tombol-utama tombol-lebar mt-2 py-2"
                  onClick={() => checkoutWhatsApp(customerName, notes)}
                >
                  <i className="bi bi-whatsapp" /> Order via WhatsApp
                </button>
                <button
                  type="button"
                  className="tombol-kosongkan"
                  onClick={clearCart}
                >
                  Clear Order
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
