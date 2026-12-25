import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buildWhatsAppOrderUrl, formatIDR } from "../data/products";
import type { CartItem, Order, ProductSlug } from "../types/store";
import { useStore } from "./StoreContext";

const STORAGE_KEY = "eckb_cart_v1";

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isDrawerOpen: boolean;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (productId: ProductSlug) => void;
  updateQty: (productId: ProductSlug, delta: number) => void;
  removeItem: (productId: ProductSlug) => void;
  clearCart: () => void;
  checkoutWhatsApp: (customerName: string, notes: string, order?: Order) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item.productId === "string" &&
        typeof item.qty === "number" &&
        item.qty > 0
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { getProduct } = useStore();
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota/privacy errors
    }
  }, [items]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 2200);
  }, []);

  const addItem = useCallback(
    (productId: ProductSlug) => {
      const product = getProduct(productId);
      if (!product) return;
      if (!product.available) {
        showToast(`${product.name} sedang habis`);
        return;
      }

      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId ? { ...i, qty: i.qty + 1 } : i
          );
        }
        return [...prev, { productId, qty: 1 }];
      });

      showToast(`${product.name} added to order`);
    },
    [getProduct, showToast]
  );

  const updateQty = useCallback((productId: ProductSlug, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.productId === productId ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeItem = useCallback((productId: ProductSlug) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(
    () => items.reduce((sum, i) => sum + i.qty, 0),
    [items]
  );

  const totalPrice = useMemo(
    () =>
      items.reduce((sum, i) => {
        const product = getProduct(i.productId);
        return sum + (product ? product.price * i.qty : 0);
      }, 0),
    [getProduct, items]
  );

  const checkoutWhatsApp = useCallback(
    (customerName: string, notes: string, order?: Order) => {
      if (order) {
        const lines = [
          `Halo Es Coklat Kabar Baik, saya baru pesan (${order.orderCode}):`,
        ];
        order.items.forEach((item) => {
          lines.push(
            `- ${item.productName} x${item.qty} (${formatIDR(item.subtotal)})`
          );
        });
        lines.push(`Outlet: ${order.outlet === "batang" ? "Batang" : "Pekalongan"}`);
        lines.push(`Tipe: ${order.orderType === "dine_in" ? "Dine-in" : "Takeaway"}`);
        lines.push(`Total: ${formatIDR(order.totalAmount)}`);
        if (order.customerName) lines.push(`Nama: ${order.customerName}`);
        if (order.notes) lines.push(`Catatan: ${order.notes}`);
        window.open(buildWhatsAppOrderUrl(lines.join("\n")), "_blank", "noopener");
        return;
      }

      if (!items.length) return;
      const lines = ["Halo Es Coklat Kabar Baik, saya mau pesan:"];
      items.forEach((item) => {
        const product = getProduct(item.productId);
        if (!product) return;
        lines.push(
          `- ${product.name} x${item.qty} (${formatIDR(product.price * item.qty)})`
        );
      });
      lines.push(`Total: ${formatIDR(totalPrice)}`);
      if (customerName.trim()) lines.push(`Nama: ${customerName.trim()}`);
      if (notes.trim()) lines.push(`Catatan: ${notes.trim()}`);

      window.open(buildWhatsAppOrderUrl(lines.join("\n")), "_blank", "noopener");
    },
    [getProduct, items, totalPrice]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      totalPrice,
      isDrawerOpen,
      toastMessage,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQty,
      removeItem,
      clearCart,
      checkoutWhatsApp,
    }),
    [
      items,
      totalItems,
      totalPrice,
      isDrawerOpen,
      toastMessage,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      checkoutWhatsApp,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
