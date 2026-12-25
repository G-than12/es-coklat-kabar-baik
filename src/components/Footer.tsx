import { Link } from "react-router-dom";
import { STORE_INFO } from "../data/products";

export function Footer() {
  return (
    <footer>
      <div className="container">
        <p className="text-muted small mb-1">{STORE_INFO.location}</p>
        <p className="text-muted small mb-2">&copy; 2025 All Rights Reserved.</p>
        <Link to="/admin" className="tautan-admin-footer">
          Admin
        </Link>
      </div>
    </footer>
  );
}
