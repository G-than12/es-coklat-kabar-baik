import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { BackToTop } from "./components/BackToTop";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { Toast } from "./components/Toast";
import { Topbar } from "./components/Topbar";
import { CartProvider } from "./context/CartContext";
import { StoreProvider } from "./context/StoreContext";
import { AdminPage } from "./pages/AdminPage";
import { HomePage } from "./pages/HomePage";
import { ProductDetailPage } from "./pages/ProductDetailPage";

function AppShell() {
  const { pathname, hash } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    document.body.classList.toggle("is-admin", isAdmin);
  }, [isAdmin]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
      </Routes>
    );
  }

  return (
    <>
      <Topbar />
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/produk/:slug" element={<ProductDetailPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Footer />
      <BackToTop />
      <CartDrawer />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </StoreProvider>
    </BrowserRouter>
  );
}
