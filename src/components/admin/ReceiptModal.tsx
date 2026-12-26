import { useEffect } from "react";
import { STORE_INFO, formatIDR } from "../../data/products";
import type { Order } from "../../types/store";

interface ReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export function ReceiptModal({ order, onClose }: ReceiptModalProps) {
  useEffect(() => {
    if (!order) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [order, onClose]);

  if (!order) return null;

  const isUnpaid = order.paymentMethod === "belum_bayar";

  return (
    <div
      className="modal-backdrop-custom receipt-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Struk Pembayaran"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="receipt-card">
        <div className="receipt-printable" id="receiptArea">
          <div className="receipt-header">
            <img
              src="/images/logo-512.png"
              alt={STORE_INFO.brandName}
              className="receipt-logo"
              width={60}
              height={60}
            />
            <div className="receipt-brand">{STORE_INFO.brandName}</div>
            <div className="receipt-meta">{STORE_INFO.location}</div>
            <div className="receipt-meta">{STORE_INFO.phoneDisplay}</div>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-row">
            <span>Kode</span>
            <strong>{order.orderCode}</strong>
          </div>
          <div className="receipt-row">
            <span>Waktu</span>
            <span>
              {new Date(order.createdAt).toLocaleString("id-ID", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </span>
          </div>
          <div className="receipt-row">
            <span>Tipe</span>
            <span>{order.orderType === "dine_in" ? "Dine-in" : "Takeaway"}</span>
          </div>
          <div className="receipt-row">
            <span>Pelanggan</span>
            <span>{order.customerName}</span>
          </div>

          <div className="receipt-divider" />

          {order.items.map((item) => (
            <div className="receipt-item" key={item.productId}>
              <div>
                <div className="receipt-item-name">{item.productName}</div>
                <div className="receipt-meta">
                  {item.qty} × {formatIDR(item.unitPrice)}
                </div>
              </div>
              <strong>{formatIDR(item.subtotal)}</strong>
            </div>
          ))}

          <div className="receipt-divider" />

          <div className="receipt-row receipt-total">
            <span>Total</span>
            <strong>{formatIDR(order.totalAmount)}</strong>
          </div>
          <div className="receipt-row">
            <span>Pembayaran</span>
            <span className="text-uppercase">
              {order.paymentMethod.replace("_", " ")}
            </span>
          </div>
          {order.source === "pos" && order.paymentMethod === "tunai" && (
            <>
              <div className="receipt-row">
                <span>Bayar</span>
                <span>{formatIDR(order.paymentAmount)}</span>
              </div>
              <div className="receipt-row">
                <span>Kembalian</span>
                <span>{formatIDR(order.changeAmount)}</span>
              </div>
            </>
          )}

          {order.notes && (
            <>
              <div className="receipt-divider" />
              <div className="receipt-meta">Catatan: {order.notes}</div>
            </>
          )}

          <div className="receipt-divider" />
          <div className="receipt-footer">
            Classic Taste, Good News.
            <br />
            Terima kasih atas kunjungan Anda.
          </div>
        </div>

        {isUnpaid && (
          <div className="admin-alert-error mt-3 mb-0 no-print">
            Pembayaran belum dikonfirmasi. Selesaikan / pilih metode bayar di
            tab <strong>Orders</strong> sebelum mencetak struk.
          </div>
        )}

        <div className="receipt-actions no-print">
          <button
            type="button"
            className="tombol-utama tombol-solid flex-fill"
            disabled={isUnpaid}
            onClick={() => window.print()}
          >
            <i className="bi bi-printer" /> Cetak Struk
          </button>
          <button type="button" className="tombol-utama" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
