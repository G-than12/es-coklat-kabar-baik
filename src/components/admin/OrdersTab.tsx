import { useState } from "react";
import { useStore } from "../../context/StoreContext";
import { formatIDR } from "../../data/products";
import type { Order, OrderStatus, PaymentMethod } from "../../types/store";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  preparing: "Diproses",
  completed: "Selesai",
  cancelled: "Batal",
};

const PAGE_SIZE = 10;

interface OrdersTabProps {
  onPrintReceipt: (order: Order) => void;
}

export function OrdersTab({ onPrintReceipt }: OrdersTabProps) {
  const { orders, updateOrderStatus, refreshOrders } = useStore();
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const visibleOrders = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleOrders.length);

  const countByStatus = (st: OrderStatus) =>
    orders.filter((o) => o.status === st).length;

  async function handleCompleteWithPayment(
    order: Order,
    method: PaymentMethod
  ) {
    await updateOrderStatus(order.id, "completed", method);
    setPayingOrderId(null);
  }

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-filter-group">
          {(["all", "pending", "preparing", "completed", "cancelled"] as const).map(
            (key) => (
              <button
                key={key}
                type="button"
                className={`admin-pill ${filter === key ? "aktif" : ""}`}
                onClick={() => {
                  setFilter(key);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {key === "all" ? "Semua" : STATUS_LABELS[key]}{" "}
                <span className="admin-pill-count">
                  {key === "all" ? orders.length : countByStatus(key)}
                </span>
              </button>
            )
          )}
        </div>

        <button
          type="button"
          className="admin-btn-outline"
          onClick={refreshOrders}
        >
          <i className="bi bi-arrow-clockwise" /> Refresh
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty">
          <i className="bi bi-inbox" />
          <p className="mb-0">
            Belum ada pesanan{" "}
            {filter !== "all" ? `berstatus ${STATUS_LABELS[filter]}` : ""}.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {visibleOrders.map((order) => (
            <div className="col-lg-6" key={order.id}>
              <div className="admin-order-card">
                <div className="admin-order-head">
                  <div>
                    <div className="admin-order-code">
                      {order.orderCode}
                      <span className={`admin-source-tag ${order.source}`}>
                        {order.source === "online" ? "Online" : "POS"}
                      </span>
                    </div>
                    <div className="admin-order-meta">
                      {order.customerName} •{" "}
                      {order.orderType === "dine_in" ? "Dine-in" : "Takeaway"} •{" "}
                      <span className="text-uppercase">
                        {order.paymentMethod.replace("_", " ")}
                      </span>{" "}
                      •{" "}
                      {new Date(order.createdAt).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <span className={`admin-status-badge ${order.status}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>

                <div className="admin-order-items">
                  {order.items.map((item) => (
                    <div className="admin-order-item" key={item.productId}>
                      <span>
                        {item.productName} × {item.qty}
                      </span>
                      <span>{formatIDR(item.subtotal)}</span>
                    </div>
                  ))}
                  {order.notes && (
                    <div className="admin-order-note">
                      <i className="bi bi-chat-left-text" /> {order.notes}
                    </div>
                  )}
                </div>

                {payingOrderId === order.id ? (
                  <div className="admin-pay-confirm">
                    <span className="admin-pay-label">Dibayar via:</span>
                    <div className="admin-pay-options">
                      {(["tunai", "qris", "transfer"] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          className="admin-btn-primary"
                          onClick={() => handleCompleteWithPayment(order, method)}
                        >
                          {method.toUpperCase()}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="admin-btn-outline"
                        onClick={() => setPayingOrderId(null)}
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="admin-order-foot">
                    <div className="admin-order-total">
                      {formatIDR(order.totalAmount)}
                    </div>
                    <div className="admin-order-actions">
                      {order.status === "pending" && (
                        <>
                          <button
                            type="button"
                            className="admin-btn-primary"
                            onClick={() => updateOrderStatus(order.id, "preparing")}
                          >
                            Proses
                          </button>
                          <button
                            type="button"
                            className="admin-btn-danger"
                            onClick={() => updateOrderStatus(order.id, "cancelled")}
                          >
                            Batal
                          </button>
                        </>
                      )}
                      {order.status === "preparing" && (
                        <button
                          type="button"
                          className="admin-btn-primary"
                          onClick={() => {
                            if (order.paymentMethod === "belum_bayar") {
                              setPayingOrderId(order.id);
                            } else {
                              updateOrderStatus(order.id, "completed");
                            }
                          }}
                        >
                          Selesai
                        </button>
                      )}
                      {order.status === "completed" &&
                        order.paymentMethod === "belum_bayar" && (
                          <button
                            type="button"
                            className="admin-btn-outline"
                            onClick={() => setPayingOrderId(order.id)}
                          >
                            Set Bayar
                          </button>
                        )}
                      <button
                        type="button"
                        className="admin-btn-outline"
                        title="Cetak struk"
                        onClick={() => onPrintReceipt(order)}
                      >
                        <i className="bi bi-printer" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {remaining > 0 && (
        <div className="text-center mt-4">
          <div className="text-muted small mb-2">
            Menampilkan {visibleOrders.length} dari {filtered.length} pesanan
          </div>
          <button
            type="button"
            className="admin-btn-outline px-4 py-2"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
          >
            Muat {Math.min(PAGE_SIZE, remaining)} Order Lagi
          </button>
        </div>
      )}
    </div>
  );
}
