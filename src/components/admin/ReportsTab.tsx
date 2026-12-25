import { useMemo, useState } from "react";
import { useStore } from "../../context/StoreContext";
import { formatIDR } from "../../data/products";
import type { Outlet, PaymentMethod } from "../../types/store";

type DateRange = "today" | "7days" | "all";
type PaymentFilter = "all" | PaymentMethod;

const RANGE_LABELS: Record<DateRange, string> = {
  today: "Hari Ini",
  "7days": "7 Hari",
  all: "Semua",
};

const PAYMENT_LABELS: Record<PaymentFilter, string> = {
  all: "Semua Bayar",
  tunai: "Tunai",
  qris: "QRIS",
  transfer: "Transfer",
  belum_bayar: "Belum Bayar",
};

export function ReportsTab() {
  const { orders } = useStore();
  const [range, setRange] = useState<DateRange>("all");
  const [outletFilter, setOutletFilter] = useState<"all" | Outlet>("all");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const cutoff =
      range === "today"
        ? startOfToday
        : range === "7days"
          ? startOfToday - 6 * 24 * 60 * 60 * 1000
          : 0;

    return orders.filter((o) => {
      if (range !== "all" && new Date(o.createdAt).getTime() < cutoff) {
        return false;
      }
      if (outletFilter !== "all" && o.outlet !== outletFilter) return false;
      if (paymentFilter !== "all" && o.paymentMethod !== paymentFilter) {
        return false;
      }
      return true;
    });
  }, [orders, outletFilter, paymentFilter, range]);

  const stats = useMemo(() => {
    const valid = filteredOrders.filter((o) => o.status !== "cancelled");
    const revenue = valid.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalCups = valid.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0),
      0
    );
    const avgOrder = valid.length ? Math.round(revenue / valid.length) : 0;

    const productMap = new Map<
      string,
      { name: string; qty: number; revenue: number }
    >();
    const paymentBreakdown: Record<PaymentMethod, number> = {
      tunai: 0,
      qris: 0,
      transfer: 0,
      belum_bayar: 0,
    };

    valid.forEach((order) => {
      paymentBreakdown[order.paymentMethod] += order.totalAmount;
      order.items.forEach((item) => {
        const prev = productMap.get(item.productId) || {
          name: item.productName,
          qty: 0,
          revenue: 0,
        };
        productMap.set(item.productId, {
          name: item.productName,
          qty: prev.qty + item.qty,
          revenue: prev.revenue + item.subtotal,
        });
      });
    });

    const topProducts = Array.from(productMap.values()).sort(
      (a, b) => b.qty - a.qty
    );
    const maxQty = topProducts[0]?.qty || 1;

    return {
      orderCount: valid.length,
      revenue,
      totalCups,
      avgOrder,
      topProducts,
      maxQty,
      paymentBreakdown,
    };
  }, [filteredOrders]);

  function exportCsv() {
    const header = [
      "Order Code",
      "Waktu",
      "Cabang",
      "Sumber",
      "Tipe",
      "Pelanggan",
      "Item",
      "Metode Bayar",
      "Total",
      "Status",
    ];
    const rows = filteredOrders.map((o) => [
      o.orderCode,
      new Date(o.createdAt).toLocaleString("id-ID"),
      o.outlet,
      o.source,
      o.orderType,
      `"${o.customerName.replace(/"/g, '""')}"`,
      `"${o.items.map((i) => `${i.productName} x${i.qty}`).join(", ")}"`,
      o.paymentMethod,
      String(o.totalAmount),
      o.status,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-es-coklat-${outletFilter}-${paymentFilter}-${range}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="admin-toolbar">
        <div className="d-flex gap-2 flex-wrap align-items-center">
          <div className="admin-filter-group">
            {(["today", "7days", "all"] as const).map((key) => (
              <button
                key={key}
                type="button"
                className={`admin-pill ${range === key ? "aktif" : ""}`}
                onClick={() => setRange(key)}
              >
                {RANGE_LABELS[key]}
              </button>
            ))}
          </div>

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
            {(
              ["all", "tunai", "qris", "transfer", "belum_bayar"] as const
            ).map((pay) => (
              <button
                key={pay}
                type="button"
                className={`admin-pill ${paymentFilter === pay ? "aktif" : ""}`}
                onClick={() => setPaymentFilter(pay)}
              >
                {PAYMENT_LABELS[pay]}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="admin-btn-outline"
          disabled={filteredOrders.length === 0}
          onClick={exportCsv}
        >
          <i className="bi bi-download" /> Export CSV
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Total Omzet</span>
            <strong className="admin-kpi-value">
              {formatIDR(stats.revenue)}
            </strong>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Jumlah Order</span>
            <strong className="admin-kpi-value">{stats.orderCount}</strong>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Cup Terjual</span>
            <strong className="admin-kpi-value">{stats.totalCups}</strong>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Rata-rata Order</span>
            <strong className="admin-kpi-value">
              {formatIDR(stats.avgOrder)}
            </strong>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5 d-grid gap-4 align-content-start">
          <div className="admin-panel-card">
            <h3 className="admin-section-title mb-3">Ringkasan Pembayaran</h3>
            <div className="d-grid gap-2 small">
              {(["tunai", "qris", "transfer", "belum_bayar"] as const).map(
                (method) => (
                  <div
                    className="d-flex justify-content-between"
                    key={method}
                  >
                    <span className="text-muted">{PAYMENT_LABELS[method]}</span>
                    <strong>{formatIDR(stats.paymentBreakdown[method])}</strong>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="admin-panel-card">
            <h3 className="admin-section-title mb-3">Menu Terlaris</h3>
            {stats.topProducts.length === 0 ? (
              <p className="text-muted mb-0">
                Belum ada data penjualan pada filter ini.
              </p>
            ) : (
              <div className="d-grid gap-3">
                {stats.topProducts.map((item) => (
                  <div key={item.name}>
                    <div className="d-flex justify-content-between small mb-1">
                      <strong>{item.name}</strong>
                      <span className="text-muted">
                        {item.qty} cup • {formatIDR(item.revenue)}
                      </span>
                    </div>
                    <div className="admin-bar-track">
                      <div
                        className="admin-bar-fill"
                        style={{
                          width: `${Math.max(
                            8,
                            (item.qty / stats.maxQty) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="admin-panel-card h-100">
            <h3 className="admin-section-title mb-3">Riwayat Transaksi</h3>
            {filteredOrders.length === 0 ? (
              <p className="text-muted mb-0">
                Belum ada transaksi tercatat pada filter ini.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table admin-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Cabang</th>
                      <th>Pelanggan</th>
                      <th>Bayar</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.slice(0, 15).map((o) => (
                      <tr key={o.id}>
                        <td className="fw-bold">{o.orderCode}</td>
                        <td className="small text-capitalize">{o.outlet}</td>
                        <td>{o.customerName}</td>
                        <td className="text-uppercase small">
                          {o.paymentMethod.replace("_", " ")}
                        </td>
                        <td className="text-nowrap">{formatIDR(o.totalAmount)}</td>
                        <td>
                          <span className={`admin-status-badge ${o.status}`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
