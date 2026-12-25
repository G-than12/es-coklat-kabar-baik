import { useCart } from "../context/CartContext";

export function Toast() {
  const { toastMessage } = useCart();

  return (
    <div
      className={`toast-keranjang ${toastMessage ? "tampil" : ""}`}
      role="status"
      aria-live="polite"
    >
      <i className="bi bi-check2" />
      <span>{toastMessage}</span>
    </div>
  );
}
