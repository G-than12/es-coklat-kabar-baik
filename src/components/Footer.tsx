import { Link } from "react-router-dom";
import { STORE_INFO } from "../data/products";

const FOOTER_LINKS = [
  { href: "/#beranda", label: "Home" },
  { href: "/#cerita", label: "About" },
  { href: "/#menu", label: "Menu" },
  { href: "/#galeri", label: "Gallery" },
  { href: "/#testimoni", label: "Testimonials" },
  { href: "/#kontak", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="footer-editorial">
      <div className="container">
        <Link to="/" className="footer-brand">
          <img
            src="/images/logo-512.png"
            alt=""
            className="logo-brand-footer"
            width={56}
            height={56}
          />
          <span>{STORE_INFO.brandName}</span>
        </Link>

        <nav className="footer-nav" aria-label="Footer navigation">
          {FOOTER_LINKS.map((item) => (
            <Link key={item.href} to={item.href} className="footer-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="footer-social">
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

        <div className="footer-bottom">
          <span>&copy; 2025 {STORE_INFO.brandName}. All Rights Reserved.</span>
          <Link to="/admin" className="tautan-admin-footer">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
