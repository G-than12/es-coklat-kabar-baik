import { useMemo } from "react";
import { useStore } from "../../context/StoreContext";
import { formatIDR } from "../../data/products";

export function ReportsTab() {
  const { orders } = useStore();

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "cancelled");
    const revenue = valid.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalCups = valid.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0),
      0
    );
    const avgOrder = valid.length ? Math.round(revenue / valid.length) : 0;

    const productMap = new Map<string, { name: string; qty: number; revenue: number }>();
    valid.forEach((order) => {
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
    };
  }, [orders]);

  function exportCsv() {
    const header = [
      "Order Code",
      "Waktu",
      "Sumber",
      "Tipe",
      "Pelanggan",
      "Item",
      "Metode Bayar",
      "Total",
      "Status",
    ];
    const rows = orders.map((o) => [
      o.orderCode,
      new Date(o.createdAt).toLocaleString("id-ID"),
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
    a.download = `laporan-es-coklat-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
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
        <div className="col-lg-5">
          <div className="admin-panel-card h-100">
            <h3 className="admin-section-title mb-3">Menu Terlaris</h3>
            {stats.topProducts.length === 0 ? (
              <p className="text-muted mb-0">Belum ada data penjualan.</p>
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
                          width: `${Math.max(8, (item.qty / stats.maxQty) * 100)}%`,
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
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="admin-section-title mb-0">Riwayat Transaksi</h3>
              <button
                type="button"
                className="admin-btn-outline"
                disabled={orders.length === 0}
                onClick={exportCsv}
              >
                <i className="bi bi-download" /> Export CSV
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-muted mb-0">Belum ada transaksi tercatat.</p>
            ) : (
              <div className="table-responsive">
                <table className="table admin-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Pelanggan</th>
                      <th>Sumber</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 12).map((o) => (
                      <tr key={o.id}>
                        <td className="fw-bold">{o.orderCode}</td>
                        <td>{o.customerName}</td>
                        <td className="text-uppercase small">{o.source}</td>
                        <td>{formatIDR(o.totalAmount)}</td>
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
