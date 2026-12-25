import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import type { Product } from "../types/store";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addItem } = useCart();

  useEffect(() => {
    if (!product) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="modal-backdrop-custom"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judulQuickView"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered w-100 px-3">
        <div className="modal-content modal-rapi bg-white">
          <div className="modal-header modal-header-rapi">
            <h5 className="modal-title" id="judulQuickView">
              {product.name}
            </h5>
            <button
              type="button"
              className="btn-close shadow-none"
              aria-label="Close"
              onClick={onClose}
            />
          </div>

          <div className="modal-body pt-0 px-4 pb-4">
            <div className="row g-4 align-items-center">
              <div className="col-md-5">
                <img
                  src={product.image}
                  alt={product.name}
                  className="gambar-modal"
                />
                <div className="mt-3 d-grid gap-2">
                  <button
                    type="button"
                    className="tombol-utama tombol-solid tombol-lebar"
                    disabled={!product.available}
                    onClick={() => addItem(product.id)}
                  >
                    <i className="bi bi-bag-plus" />{" "}
                    {product.available ? "Add to Order" : "Sold Out"}
                  </button>
                  <Link
                    to={`/produk/${product.id}`}
                    className="tombol-utama tombol-lebar"
                    onClick={onClose}
                  >
                    View Full Product
                  </Link>
                </div>
              </div>

              <div className="col-md-7">
                <div className="isi-modal">
                  <div className="qv-meta">{product.category}</div>
                  <h4 className="qv-title">{product.name}</h4>
                  <div className="qv-price">{product.priceLabel}</div>
                  <p className="qv-desc">{product.shortDescription}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
