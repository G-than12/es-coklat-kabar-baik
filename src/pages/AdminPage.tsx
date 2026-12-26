import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AdminLogin } from "../components/admin/AdminLogin";
import { MenuTab } from "../components/admin/MenuTab";
import { MessagesTab } from "../components/admin/MessagesTab";
import { OrdersTab } from "../components/admin/OrdersTab";
import { PosTab } from "../components/admin/PosTab";
import { ReceiptModal } from "../components/admin/ReceiptModal";
import { ReportsTab } from "../components/admin/ReportsTab";
import { ResetPasswordCard } from "../components/admin/ResetPasswordCard";
import { useStore } from "../context/StoreContext";
import { STORE_INFO } from "../data/products";
import { playOrderChime } from "../lib/sound";
import type { Order } from "../types/store";

type AdminTab = "orders" | "pos" | "menu" | "messages" | "reports";

export function AdminPage() {
  const {
    session,
    orders,
    messages,
    incomingOrderCode,
    clearIncomingOrderAlert,
    logoutAdmin,
    resetAdminPassword,
    passwordRecovery,
    loading,
  } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastCode, setToastCode] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const accountRef = useRef<HTMLDivElement | null>(null);

  // Notifikasi toast + bunyi chime saat order online baru masuk
  useEffect(() => {
    if (!incomingOrderCode) return;
    setToastCode(incomingOrderCode);
    if (soundEnabled) playOrderChime();
    const timer = window.setTimeout(() => {
      setToastCode(null);
      clearIncomingOrderAlert();
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [incomingOrderCode, soundEnabled, clearIncomingOrderAlert]);

  useEffect(() => {
    if (!accountOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
        setResetNotice(null);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAccountOpen(false);
        setResetNotice(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [accountOpen]);

  if (loading) {
    return (
      <div className="admin-login-wrap">
        <div className="text-muted">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return <AdminLogin />;
  }

  if (passwordRecovery) {
    return (
      <ResetPasswordCard
        onSuccess={(msg) => {
          setStatusToast(msg);
          window.setTimeout(() => setStatusToast(null), 4500);
        }}
      />
    );
  }

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const unreadMessagesCount = messages.filter((m) => !m.isRead).length;
  const userInitial = (session.email[0] || "A").toUpperCase();

  async function handleForgotPassword() {
    if (!session) return;
    const res = await resetAdminPassword(session.email);
    setResetNotice(res.message);
  }

  return (
    <div className="admin-shell">
      <div className="admin-accent-strip" aria-hidden="true" />
      <header className="admin-topbar">
        <div className="container d-flex justify-content-between align-items-center gap-3">
          <Link to="/" className="admin-brand">
            <img
              src="/images/logo-512.png"
              alt=""
              className="logo-brand-admin"
              width={32}
              height={32}
            />
            <span>{STORE_INFO.brandName}</span>
          </Link>

          <div className="d-flex align-items-center gap-3">
            <Link to="/" className="admin-nav-link">
              <i className="bi bi-shop" />
              <span className="d-none d-sm-inline">Storefront</span>
            </Link>

            <button
              type="button"
              className="admin-sound-btn"
              aria-label={
                soundEnabled
                  ? "Matikan bunyi notifikasi order"
                  : "Aktifkan bunyi notifikasi order"
              }
              title={
                soundEnabled ? "Suara notif: ON" : "Suara notif: OFF"
              }
              onClick={() => setSoundEnabled((prev) => !prev)}
            >
              <i className={soundEnabled ? "bi bi-bell" : "bi bi-bell-slash"} />
            </button>

            <div className="admin-account-wrap" ref={accountRef}>
              <button
                type="button"
                className={`admin-account-btn ${accountOpen ? "aktif" : ""}`}
                aria-label="Akun admin"
                aria-expanded={accountOpen}
                onClick={() => {
                  setAccountOpen((prev) => !prev);
                  setResetNotice(null);
                }}
              >
                <span>{userInitial}</span>
              </button>

              {accountOpen && (
                <div className="admin-account-menu" role="menu">
                  <div className="admin-account-header">
                    <div className="admin-account-role">Administrator</div>
                    <div className="admin-account-email">{session.email}</div>
                  </div>

                  {resetNotice && (
                    <div className="admin-account-notice">{resetNotice}</div>
                  )}

                  <div className="admin-account-actions">
                    <button
                      type="button"
                      className="admin-account-item"
                      role="menuitem"
                      onClick={handleForgotPassword}
                    >
                      <i className="bi bi-key" /> Lupa Password
                    </button>
                    <button
                      type="button"
                      className="admin-account-item logout"
                      role="menuitem"
                      onClick={logoutAdmin}
                    >
                      <i className="bi bi-box-arrow-right" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container py-4">
        <div className="admin-tabs mb-4" role="tablist">
          <button
            type="button"
            role="tab"
            className={`admin-tab-btn ${activeTab === "orders" ? "aktif" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            <i className="bi bi-receipt" /> Orders
            {pendingCount > 0 && (
              <span className="admin-tab-badge">{pendingCount}</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            className={`admin-tab-btn ${activeTab === "pos" ? "aktif" : ""}`}
            onClick={() => setActiveTab("pos")}
          >
            <i className="bi bi-grid" /> POS Kasir
          </button>
          <button
            type="button"
            role="tab"
            className={`admin-tab-btn ${activeTab === "menu" ? "aktif" : ""}`}
            onClick={() => setActiveTab("menu")}
          >
            <i className="bi bi-cup-straw" /> Menu
          </button>
          <button
            type="button"
            role="tab"
            className={`admin-tab-btn ${activeTab === "messages" ? "aktif" : ""}`}
            onClick={() => setActiveTab("messages")}
          >
            <i className="bi bi-envelope" /> Pesan
            {unreadMessagesCount > 0 && (
              <span className="admin-tab-badge">{unreadMessagesCount}</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            className={`admin-tab-btn ${activeTab === "reports" ? "aktif" : ""}`}
            onClick={() => setActiveTab("reports")}
          >
            <i className="bi bi-bar-chart" /> Laporan
          </button>
        </div>

        <div key={activeTab} className="admin-tab-panel">
          {activeTab === "orders" && (
            <OrdersTab onPrintReceipt={setReceiptOrder} />
          )}
          {activeTab === "pos" && <PosTab onOrderCreated={setReceiptOrder} />}
          {activeTab === "menu" && <MenuTab />}
          {activeTab === "messages" && <MessagesTab />}
          {activeTab === "reports" && <ReportsTab />}
        </div>
      </div>

      <ReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />

      {/* Toast notifikasi order online baru / status */}
      <div
        className={`admin-order-toast ${toastCode || statusToast ? "tampil" : ""}`}
        role="status"
        aria-live="polite"
        onClick={() => {
          if (toastCode) {
            setActiveTab("orders");
            setToastCode(null);
            clearIncomingOrderAlert();
          } else {
            setStatusToast(null);
          }
        }}
      >
        <i className={toastCode ? "bi bi-bell-fill" : "bi bi-check-circle-fill"} />
        <span>
          {toastCode ? (
            <>
              Order online baru masuk: <strong>{toastCode}</strong>
            </>
          ) : (
            statusToast
          )}
        </span>
      </div>
    </div>
  );
}
