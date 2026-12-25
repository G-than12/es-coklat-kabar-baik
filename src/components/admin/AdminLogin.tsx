import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { STORE_INFO, isValidEmail } from "../../data/products";

export function AdminLogin() {
  const { mode, loginAdmin, resetAdminPassword } = useStore();
  const [email, setEmail] = useState(
    mode === "local" ? "admin@escoklat.id" : ""
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    const res = await loginAdmin(email, password);
    setLoading(false);
    if (!res.ok) setError(res.message || "Gagal login.");
  }

  async function handleForgotPassword() {
    setError(null);
    setNotice(null);
    if (!isValidEmail(email)) {
      setError("Masukkan email admin yang valid terlebih dahulu.");
      return;
    }
    setLoading(true);
    const res = await resetAdminPassword(email);
    setLoading(false);
    if (res.ok) setNotice(res.message);
    else setError(res.message);
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-brand">{STORE_INFO.brandName}</div>
        <h1 className="admin-login-title">Admin &amp; POS</h1>
        <p className="admin-login-sub">
          {mode === "supabase"
            ? "Masuk menggunakan akun admin Supabase."
            : "Mode Lokal (Demo) — data tersimpan di browser & sinkron antar tab."}
        </p>

        {mode === "local" && (
          <div className="admin-demo-hint">
            Demo login: <strong>admin@escoklat.id</strong> /{" "}
            <strong>admin123</strong>
          </div>
        )}

        {notice && (
          <div className="admin-account-notice mb-3" role="status">
            {notice}
          </div>
        )}

        {error && (
          <div className="admin-alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="label-form" htmlFor="adminEmail">
              Email
            </label>
            <input
              id="adminEmail"
              type="email"
              className="input-form"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@escoklat.id"
              required
            />
          </div>
          <div className="mb-2">
            <label className="label-form" htmlFor="adminPassword">
              Password
            </label>
            <input
              id="adminPassword"
              type="password"
              className="input-form"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <div className="text-end mb-4">
            <button
              type="button"
              className="btn btn-link p-0 admin-back-link text-decoration-none"
              disabled={loading}
              onClick={handleForgotPassword}
            >
              Lupa password?
            </button>
          </div>
          <button
            type="submit"
            className="tombol-utama tombol-solid tombol-lebar"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Sign In"}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link to="/" className="admin-back-link">
            <i className="bi bi-arrow-left" /> Kembali ke Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
