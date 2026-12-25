import { useState } from "react";
import { useStore } from "../../context/StoreContext";
import { formatIDR } from "../../data/products";
import type { Order, OrderStatus, Outlet } from "../../types/store";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  preparing: "Diproses",
  completed: "Selesai",
  cancelled: "Batal",
};

interface OrdersTabProps {
  onPrintReceipt: (order: Order) => void;
}

export function OrdersTab({ onPrintReceipt }: OrdersTabProps) {
  const { orders, updateOrderStatus, refreshOrders } = useStore();
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [outletFilter, setOutletFilter] = useState<"all" | Outlet>("all");

  const outletOrders =
    outletFilter === "all"
      ? orders
      : orders.filter((o) => o.outlet === outletFilter);

  const filtered =
    filter === "all"
      ? outletOrders
      : outletOrders.filter((o) => o.status === filter);

  const countByStatus = (st: OrderStatus) =>
    outletOrders.filter((o) => o.status === st).length;

  return (
    <div>
      <div className="admin-toolbar">
        <div className="d-flex gap-2 flex-wrap align-items-center">
          <div className="admin-filter-group">
            {(["all", "pekalongan", "batang"] as const).map((branch) => (
              <button
                key={branch}
                type="button"
                className={`admin-pill ${outletFilter === branch ? "aktif" : ""}`}
                onClick={() => setOutletFilter(branch)}
              >
                {branch === "all"
                  ? "Semua Cabang"
                  : branch === "pekalongan"
                    ? "Pekalongan"
                    : "Batang"}
              </button>
            ))}
          </div>

          <div className="admin-filter-group">
            {(["all", "pending", "preparing", "completed", "cancelled"] as const).map(
              (key) => (
                <button
                  key={key}
                  type="button"
                  className={`admin-pill ${filter === key ? "aktif" : ""}`}
                  onClick={() => setFilter(key)}
                >
                  {key === "all" ? "Semua" : STATUS_LABELS[key]}{" "}
                  <span className="admin-pill-count">
                    {key === "all" ? outletOrders.length : countByStatus(key)}
                  </span>
                </button>
              )
            )}
          </div>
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
          {filtered.map((order) => (
            <div className="col-lg-6" key={order.id}>
              <div className="admin-order-card">
                <div className="admin-order-head">
                  <div>
                    <div className="admin-order-code">
                      {order.orderCode}
                      <span className={`admin-source-tag ${order.source}`}>
                        {order.source === "online" ? "Online" : "POS"}
                      </span>
                      <span className="admin-source-tag">
                        {order.outlet === "batang" ? "Batang" : "Pekalongan"}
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
                        onClick={() => updateOrderStatus(order.id, "completed")}
                      >
                        Selesai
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
