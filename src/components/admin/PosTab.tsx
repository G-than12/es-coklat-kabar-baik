import { useMemo, useState } from "react";
import { useStore } from "../../context/StoreContext";
import { formatIDR } from "../../data/products";
import type { Order, OrderType, PaymentMethod } from "../../types/store";

interface PosLine {
  productId: string;
  qty: number;
}

interface PosTabProps {
  onOrderCreated: (order: Order) => void;
}

export function PosTab({ onOrderCreated }: PosTabProps) {
  const { products, createOrder, getProduct } = useStore();
  const [lines, setLines] = useState<PosLine[]>([]);
  const [orderType, setOrderType] = useState<OrderType>("takeaway");
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("tunai");
  const [cashInput, setCashInput] = useState("");
  const [confirmStep, setConfirmStep] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = useMemo(
    () =>
      lines.reduce((sum, l) => {
        const p = getProduct(l.productId);
        return sum + (p ? p.price * l.qty : 0);
      }, 0),
    [getProduct, lines]
  );

  const paidAmount =
    paymentMethod === "tunai" ? Number(cashInput || 0) : total;
  const changeAmount =
    paymentMethod === "tunai" ? Math.max(0, paidAmount - total) : 0;

  function addProduct(productId: string) {
    if (confirmStep) return;
    const prod = getProduct(productId);
    if (!prod || !prod.available) return;
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === productId);
      if (existing) {
        return prev.map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { productId, qty: 1 }];
    });
  }

  function updateQty(productId: string, delta: number) {
    setLines((prev) =>
      prev
        .map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty > 0)
    );
  }

  function handleOpenConfirm() {
    setError(null);
    if (!lines.length) {
      setError("Pilih minimal 1 menu terlebih dahulu.");
      return;
    }
    if (paymentMethod === "tunai" && paidAmount < total) {
      setError("Nominal uang tunai kurang dari total belanja.");
      return;
    }
    setPaymentVerified(false);
    setConfirmStep(true);
  }

  async function handleConfirmAndSave() {
    if (!paymentVerified) {
      setError("Centang konfirmasi bahwa pembayaran sudah diterima & diperiksa.");
      return;
    }
    setError(null);
    setSubmitting(true);
    const res = await createOrder({
      source: "pos",
      orderType,
      customerName,
      notes,
      paymentMethod,
      paymentAmount: paidAmount,
      items: lines,
    });
    setSubmitting(false);

    if (!res.ok || !res.order) {
      setError(res.message || "Gagal menyimpan transaksi.");
      return;
    }

    setLines([]);
    setCustomerName("");
    setNotes("");
    setCashInput("");
    setConfirmStep(false);
    setPaymentVerified(false);
    onOrderCreated(res.order);
  }

  return (
    <div className="row g-4">
      <div className="col-lg-7">
        <div className="row g-3">
          {products.map((product) => (
            <div className="col-sm-6 col-md-4" key={product.id}>
              <button
                type="button"
                className={`pos-product-btn ${
                  !product.available ? "habis" : ""
                }`}
                disabled={!product.available || confirmStep}
                onClick={() => addProduct(product.id)}
              >
                <img src={product.image} alt={product.name} />
                <div className="pos-product-info">
                  <div className="pos-product-name">{product.name}</div>
                  <div className="pos-product-price">
                    {product.available ? product.priceLabel : "Sold Out"}
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="col-lg-5">
        <div className="pos-bill-card">
          <h3 className="pos-bill-title">
            {confirmStep ? "Konfirmasi Pembayaran" : "Kasir / Order Baru"}
          </h3>

          {confirmStep ? (
            <div className="pos-confirm-box">
              <div className="ringkasan-konfirmasi">
                <div className="baris-ringkasan">
                  <span>Pelanggan</span>
                  <strong>{customerName.trim() || "Walk-in Customer"}</strong>
                </div>
                <div className="baris-ringkasan">
                  <span>Tipe</span>
                  <strong>
                    {orderType === "dine_in" ? "Dine-in" : "Takeaway"}
                  </strong>
                </div>
                <div className="baris-ringkasan">
                  <span>Metode Bayar</span>
                  <strong className="text-uppercase">{paymentMethod}</strong>
                </div>
                <div className="baris-ringkasan total">
                  <span>Total Tagihan</span>
                  <strong>{formatIDR(total)}</strong>
                </div>
                {paymentMethod === "tunai" && (
                  <>
                    <div className="baris-ringkasan">
                      <span>Uang Diterima</span>
                      <strong>{formatIDR(paidAmount)}</strong>
                    </div>
                    <div className="baris-ringkasan text-success">
                      <span>Kembalian</span>
                      <strong>{formatIDR(changeAmount)}</strong>
                    </div>
                  </>
                )}
              </div>

              <label className="pos-confirm-check">
                <input
                  type="checkbox"
                  checked={paymentVerified}
                  onChange={(e) => {
                    setPaymentVerified(e.target.checked);
                    setError(null);
                  }}
                />
                <span>
                  Saya sudah menerima &amp; memeriksa pembayaran{" "}
                  <strong className="text-uppercase">{paymentMethod}</strong>{" "}
                  sebesar <strong>{formatIDR(total)}</strong>.
                </span>
              </label>

              {error && <div className="admin-alert-error">{error}</div>}

              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="tombol-checkout-wa"
                  disabled={!paymentVerified || submitting}
                  onClick={handleConfirmAndSave}
                >
                  <i className="bi bi-check2-circle" />{" "}
                  {submitting ? "Menyimpan..." : "Konfirmasi & Tampilkan Struk"}
                </button>
                <button
                  type="button"
                  className="admin-btn-outline py-2"
                  disabled={submitting}
                  onClick={() => {
                    setConfirmStep(false);
                    setPaymentVerified(false);
                    setError(null);
                  }}
                >
                  Kembali Edit Order
                </button>
              </div>
            </div>
          ) : (
            <>
              {lines.length === 0 ? (
                <div className="pos-bill-empty">
                  Klik menu di sebelah kiri untuk mulai transaksi.
                </div>
              ) : (
                <div className="pos-bill-lines">
                  {lines.map((line) => {
                    const p = getProduct(line.productId);
                    if (!p) return null;
                    return (
                      <div className="pos-bill-line" key={line.productId}>
                        <div className="flex-fill">
                          <div className="pos-line-name">{p.name}</div>
                          <div className="pos-line-sub">
                            {formatIDR(p.price)} × {line.qty}
                          </div>
                        </div>
                        <div className="kontrol-qty me-2">
                          <button
                            type="button"
                            className="tombol-qty"
                            onClick={() => updateQty(line.productId, -1)}
                          >
                            −
                          </button>
                          <span className="nilai-qty">{line.qty}</span>
                          <button
                            type="button"
                            className="tombol-qty"
                            onClick={() => updateQty(line.productId, 1)}
                          >
                            +
                          </button>
                        </div>
                        <strong className="pos-line-total">
                          {formatIDR(p.price * line.qty)}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pilihan-tipe-order mt-3">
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
                className="input-keranjang mt-2"
                placeholder="Nama pelanggan (opsional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <input
                type="text"
                className="input-keranjang"
                placeholder="Catatan (opsional, mis. less ice)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <div className="pos-payment-row mt-2">
                {(["tunai", "qris", "transfer"] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    className={`opsi-tipe ${
                      paymentMethod === method ? "aktif" : ""
                    }`}
                    onClick={() => setPaymentMethod(method)}
                  >
                    {method.toUpperCase()}
                  </button>
                ))}
              </div>

              {paymentMethod === "tunai" && (
                <div className="mt-2">
                  <input
                    type="number"
                    className="input-keranjang"
                    placeholder="Nominal uang diterima"
                    value={cashInput}
                    onChange={(e) => setCashInput(e.target.value)}
                  />
                  <div className="pos-quick-cash">
                    <button
                      type="button"
                      onClick={() => setCashInput(String(total))}
                    >
                      Pas
                    </button>
                    {[20000, 50000, 100000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setCashInput(String(val))}
                      >
                        {val / 1000}K
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && <div className="admin-alert-error mt-2">{error}</div>}

              <div className="baris-total-keranjang mt-3">
                <span className="label-total">Total</span>
                <span className="nilai-total">{formatIDR(total)}</span>
              </div>

              {paymentMethod === "tunai" &&
                paidAmount >= total &&
                total > 0 && (
                  <div className="pos-change-row mb-3">
                    <span>Kembalian</span>
                    <strong>{formatIDR(changeAmount)}</strong>
                  </div>
                )}

              <button
                type="button"
                className="tombol-checkout-wa"
                disabled={lines.length === 0}
                onClick={handleOpenConfirm}
              >
                Lanjut Konfirmasi Bayar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
