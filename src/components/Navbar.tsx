import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { STORE_INFO } from "../data/products";
import { useScrollMetrics, useScrollSpy } from "../hooks/useScrollEffects";

const NAV_ITEMS = [
  { id: "beranda", label: "Home" },
  { id: "cerita", label: "About" },
  { id: "menu", label: "Menu" },
  { id: "galeri", label: "Gallery" },
  { id: "testimoni", label: "Testimonials" },
  { id: "kontak", label: "Contact" },
];

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export function Navbar() {
  const { totalItems, openDrawer } = useCart();
  const { progress, isShrunk } = useScrollMetrics();
  const location = useLocation();
  const isHome = location.pathname === "/";
  const activeId = useScrollSpy(SECTION_IDS, isHome);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div
        className="progress-scroll"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
      <div className={`bungkus-header ${isShrunk ? "header-menyusut" : ""}`}>
        <nav className="navigasi navbar navbar-expand-lg">
          <div className="container">
            <Link
              className="judul-brand"
              to="/"
              onClick={() => setMenuOpen(false)}
            >
              <img
                src="/images/logo-512.png"
                alt=""
                className="logo-brand-nav"
                width={36}
                height={36}
              />
              <span>{STORE_INFO.brandName}</span>
            </Link>

            <button
              className="navbar-toggler border-0 shadow-none"
              type="button"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="navbar-toggler-icon" />
            </button>

            <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
              <ul className="navbar-nav ms-auto align-items-lg-center">
                {NAV_ITEMS.map((item) => (
                  <li className="nav-item" key={item.id}>
                    {isHome ? (
                      <a
                        className={`tautan-nav nav-link ${
                          activeId === item.id ? "active" : ""
                        }`}
                        href={`#${item.id}`}
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        className="tautan-nav nav-link"
                        to={`/#${item.id}`}
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
                <li className="nav-item">
                  <button
                    type="button"
                    className="tombol-keranjang-nav"
                    aria-label="Open order bag"
                    onClick={() => {
                      setMenuOpen(false);
                      openDrawer();
                    }}
                  >
                    <i className="bi bi-bag" />
                    <span
                      className={`badge-keranjang ${
                        totalItems > 0 ? "tampil" : ""
                      }`}
                      aria-hidden="true"
                    >
                      {totalItems}
                    </span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
