import { useState, type FormEvent } from "react";
import { useStore } from "../../context/StoreContext";
import { STORE_INFO } from "../../data/products";

export function ResetPasswordCard({
  onSuccess,
}: {
  onSuccess?: (message: string) => void;
}) {
  const { session, updateAdminPassword, clearPasswordRecovery } = useStore();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError("Password baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    const res = await updateAdminPassword(newPassword);
    setLoading(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }
    onSuccess?.(res.message);
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <img
          src="/images/logo-512.png"
          alt={STORE_INFO.brandName}
          className="admin-login-logo"
          width={72}
          height={72}
        />
        <div className="admin-login-brand">{STORE_INFO.brandName}</div>
        <h1 className="admin-login-title mb-2">Password Baru</h1>
        {session?.email && (
          <p className="text-muted small mb-4">
            Atur ulang password untuk <strong>{session.email}</strong>.
          </p>
        )}

        {error && (
          <div className="admin-alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="label-form" htmlFor="newAdminPassword">
              Password Baru
            </label>
            <input
              id="newAdminPassword"
              type="password"
              className="input-form"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              minLength={6}
              required
              autoFocus
            />
          </div>
          <div className="mb-4">
            <label className="label-form" htmlFor="confirmAdminPassword">
              Konfirmasi Password Baru
            </label>
            <input
              id="confirmAdminPassword"
              type="password"
              className="input-form"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
              minLength={6}
              required
            />
          </div>
          <button
            type="submit"
            className="tombol-utama tombol-solid tombol-lebar"
            disabled={loading}
          >
            {loading ? "Menyimpan..." : "Simpan Password Baru"}
          </button>
        </form>

        <div className="text-center mt-4">
          <button
            type="button"
            className="btn btn-link p-0 admin-back-link text-decoration-none"
            onClick={clearPasswordRecovery}
          >
            Lewati &amp; Masuk Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
