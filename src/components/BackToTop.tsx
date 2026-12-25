import { useScrollMetrics } from "../hooks/useScrollEffects";

export function BackToTop() {
  const { showBackToTop } = useScrollMetrics();

  return (
    <button
      type="button"
      className={`tombol-ke-atas ${showBackToTop ? "tampil" : ""}`}
      aria-label="Kembali ke atas"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <i className="bi bi-arrow-up" />
    </button>
  );
}
