import { STORE_INFO } from "../data/products";

export function Topbar() {
  return (
    <div className="bilah-atas">
      <div className="container d-flex justify-content-between align-items-center">
        <div className="teks-promo">{STORE_INFO.promoText}</div>
        <div className="ikon-sosial d-flex align-items-center">
          <a
            href={STORE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <i className="bi bi-instagram" />
          </a>
          <a
            href={STORE_INFO.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
          >
            <i className="bi bi-tiktok" />
          </a>
          <a
            href={STORE_INFO.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <i className="bi bi-facebook" />
          </a>
          <a
            href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
          >
            <i className="bi bi-whatsapp" />
          </a>
        </div>
      </div>
    </div>
  );
}
