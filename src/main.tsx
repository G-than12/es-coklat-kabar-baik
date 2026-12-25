import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles/variables.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/signature.css";
import "./styles/gallery.css";
import "./styles/testimonials.css";
import "./styles/contact.css";
import "./styles/product-detail.css";
import "./styles/cart.css";
import "./styles/admin.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
