import { useEffect } from "react";
import type { GalleryItem } from "../types/store";

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}: GalleryLightboxProps) {
  const isOpen = activeIndex !== null && Boolean(items[activeIndex]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft")
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      if (e.key === "ArrowRight")
        onChangeIndex((activeIndex + 1) % items.length);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, activeIndex, items.length, onChangeIndex, onClose]);

  const current = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div
      className={`lightbox-galeri ${isOpen ? "buka" : ""}`}
      aria-hidden={!isOpen}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="tombol-lightbox-tutup"
        aria-label="Tutup galeri"
        onClick={onClose}
      >
        <i className="bi bi-x-lg" />
      </button>

      {activeIndex !== null && (
        <>
          <button
            type="button"
            className="tombol-lightbox-nav tombol-lightbox-prev"
            aria-label="Foto sebelumnya"
            onClick={() =>
              onChangeIndex((activeIndex - 1 + items.length) % items.length)
            }
          >
            <i className="bi bi-chevron-left" />
          </button>

          {current && (
            <div className="konten-lightbox">
              <img src={current.src} alt={current.alt} />
              <div className="caption-lightbox">
                {current.title} — {current.subtitle}
              </div>
            </div>
          )}

          <button
            type="button"
            className="tombol-lightbox-nav tombol-lightbox-next"
            aria-label="Foto berikutnya"
            onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
          >
            <i className="bi bi-chevron-right" />
          </button>
        </>
      )}
    </div>
  );
}
