import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PRODUCTS as SEED_PRODUCTS, formatIDR } from "../data/products";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type {
  AdminSession,
  CreateOrderInput,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductReview,
} from "../types/store";

const KEYS = {
  products: "eckb_products_v1",
  orders: "eckb_orders_v1",
  reviews: "eckb_reviews_v1",
  session: "eckb_admin_session_v1",
};

const DEMO_ADMIN_EMAIL = "admin@escoklat.id";
const DEMO_ADMIN_PASS = "admin123";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/privacy errors
  }
}

function generateOrderCode(existingCount: number): string {
  const num = existingCount + 1;
  return `EC-${String(num).padStart(3, "0")}`;
}

function mapDbProduct(row: Record<string, unknown>): Product {
  const price = Number(row.price || 0);
  return {
    id: String(row.id),
    name: String(row.name),
    price,
    priceLabel: formatIDR(price),
    category: String(row.category || "Signature Menu"),
    shortDescription: String(row.short_description || ""),
    description: String(row.description || ""),
    bestFor: String(row.best_for || "Everyday drink"),
    tasteProfile: String(row.taste_profile || "Smooth chocolate"),
    size: String(row.size || "Regular"),
    topping: String(row.topping || "-"),
    serving: String(row.serving || "Cold / Ice"),
    image: String(row.image || "/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png"),
    gallery: Array.isArray(row.gallery) ? row.gallery.map(String) : [],
    available: Boolean(row.available),
  };
}

interface StoreContextValue {
  mode: "supabase" | "local";
  products: Product[];
  orders: Order[];
  reviews: ProductReview[];
  session: AdminSession | null;
  loading: boolean;
  getProduct: (id: string) => Product | undefined;
  loginAdmin: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message?: string }>;
  logoutAdmin: () => Promise<void>;
  resetAdminPassword: (
    email: string
  ) => Promise<{ ok: boolean; message: string }>;
  createOrder: (
    input: CreateOrderInput
  ) => Promise<{ ok: boolean; order?: Order; message?: string }>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  toggleProductAvailability: (productId: string) => Promise<void>;
  updateProductPrice: (productId: string, price: number) => Promise<void>;
  addProduct: (input: {
    name: string;
    price: number;
    category: string;
    shortDescription: string;
    image: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  addReview: (input: {
    productId: string;
    name: string;
    email: string;
    rating: number;
    comment: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  refreshOrders: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const mode: "supabase" | "local" = isSupabaseConfigured ? "supabase" : "local";

  const [products, setProducts] = useState<Product[]>(() =>
    mode === "local" ? readStorage(KEYS.products, SEED_PRODUCTS) : SEED_PRODUCTS
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    mode === "local" ? readStorage(KEYS.orders, []) : []
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    mode === "local" ? readStorage(KEYS.reviews, []) : []
  );
  const [session, setSession] = useState<AdminSession | null>(() =>
    mode === "local" ? readStorage(KEYS.session, null) : null
  );
  const [loading, setLoading] = useState(mode === "supabase");

  const getProduct = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  // Sync antar tab di Local Mode agar order dari "/" langsung muncul di "/admin"
  useEffect(() => {
    if (mode !== "local") return;
    function onStorage(e: StorageEvent) {
      if (e.key === KEYS.products && e.newValue) {
        setProducts(JSON.parse(e.newValue));
      }
      if (e.key === KEYS.orders && e.newValue) {
        setOrders(JSON.parse(e.newValue));
      }
      if (e.key === KEYS.reviews && e.newValue) {
        setReviews(JSON.parse(e.newValue));
      }
      if (e.key === KEYS.session) {
        setSession(e.newValue ? JSON.parse(e.newValue) : null);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [mode]);

  const fetchSupabaseProducts = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true });
    if (data && data.length > 0) {
      setProducts(data.map((row) => mapDbProduct(row as Record<string, unknown>)));
    }
  }, []);

  const fetchSupabaseOrders = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });

    if (data) {
      const mapped: Order[] = data.map((row) => ({
        id: row.id,
        orderCode: row.order_code,
        source: row.source,
        orderType: row.order_type,
        customerName: row.customer_name,
        notes: row.notes || "",
        paymentMethod: row.payment_method,
        paymentAmount: Number(row.payment_amount || 0),
        changeAmount: Number(row.change_amount || 0),
        totalAmount: Number(row.total_amount || 0),
        status: row.status,
        createdAt: row.created_at,
        items: (row.order_items || []).map((item: Record<string, unknown>) => ({
          productId: String(item.product_id),
          productName: String(item.product_name),
          unitPrice: Number(item.unit_price || 0),
          qty: Number(item.qty || 1),
          subtotal: Number(item.subtotal || 0),
        })),
      }));
      setOrders(mapped);
    }
  }, []);

  const fetchSupabaseReviews = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("store_reviews")
      .select("id, product_id, name, rating, comment, created_at")
      .order("created_at", { ascending: false });
    if (data) {
      setReviews(
        data.map((row) => ({
          id: row.id,
          productId: row.product_id,
          name: row.name,
          email: "",
          rating: Number(row.rating),
          comment: row.comment,
          createdAt: new Date(row.created_at).toLocaleDateString("id-ID"),
        }))
      );
    }
  }, []);

  // Bootstrap Supabase session & data + realtime listener
  useEffect(() => {
    if (mode !== "supabase" || !supabase) return;
    const client = supabase;
    let active = true;

    async function init() {
      setLoading(true);
      await fetchSupabaseProducts();
      await fetchSupabaseReviews();
      const { data } = await client.auth.getSession();
      if (active && data.session?.user?.email) {
        setSession({ email: data.session.user.email, mode: "supabase" });
        await fetchSupabaseOrders();
      }
      if (active) setLoading(false);
    }

    init();

    const { data: authSub } = client.auth.onAuthStateChange((_event, next) => {
      if (next?.user?.email) {
        setSession({ email: next.user.email, mode: "supabase" });
        fetchSupabaseOrders();
      } else {
        setSession(null);
        setOrders([]);
      }
    });

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
    };
  }, [mode, fetchSupabaseOrders, fetchSupabaseProducts, fetchSupabaseReviews]);

  // Realtime subscription untuk order masuk ketika admin login
  useEffect(() => {
    if (mode !== "supabase" || !supabase || !session) return;
    const client = supabase;
    const channel = client
      .channel("orders-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => {
          fetchSupabaseOrders();
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [mode, session, fetchSupabaseOrders]);

  const loginAdmin = useCallback(
    async (email: string, password: string) => {
      if (mode === "supabase" && supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) return { ok: false, message: error.message };
        return { ok: true };
      }

      // Local demo mode auth
      if (
        email.trim().toLowerCase() === DEMO_ADMIN_EMAIL &&
        password === DEMO_ADMIN_PASS
      ) {
        const next: AdminSession = { email: DEMO_ADMIN_EMAIL, mode: "local" };
        setSession(next);
        writeStorage(KEYS.session, next);
        return { ok: true };
      }
      return {
        ok: false,
        message: "Email atau password salah. (Demo: admin@escoklat.id / admin123)",
      };
    },
    [mode]
  );

  const logoutAdmin = useCallback(async () => {
    if (mode === "supabase" && supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    writeStorage(KEYS.session, null);
  }, [mode]);

  const resetAdminPassword = useCallback(
    async (email: string) => {
      if (mode === "supabase" && supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        if (error) return { ok: false, message: error.message };
        return {
          ok: true,
          message: `Link reset password telah dikirim ke ${email.trim()}.`,
        };
      }
      return {
        ok: true,
        message:
          "Reset password otomatis aktif setelah terhubung ke Supabase. Saat ini gunakan akun demo admin123.",
      };
    },
    [mode]
  );

  const createOrder = useCallback(
    async (input: CreateOrderInput) => {
      const builtItems: OrderItem[] = input.items
        .map((i) => {
          const prod = getProduct(i.productId);
          if (!prod || i.qty <= 0) return null;
          return {
            productId: prod.id,
            productName: prod.name,
            unitPrice: prod.price,
            qty: i.qty,
            subtotal: prod.price * i.qty,
          };
        })
        .filter((x): x is OrderItem => Boolean(x));

      if (!builtItems.length) {
        return { ok: false, message: "Keranjang pesanan masih kosong." };
      }

      const totalAmount = builtItems.reduce((sum, i) => sum + i.subtotal, 0);
      const paymentAmount =
        input.source === "pos"
          ? Number(input.paymentAmount || totalAmount)
          : 0;
      const changeAmount =
        input.source === "pos" && input.paymentMethod === "tunai"
          ? Math.max(0, paymentAmount - totalAmount)
          : 0;
      const initialStatus: OrderStatus =
        input.source === "pos" ? "completed" : "pending";
      const customerName =
        input.customerName.trim() ||
        (input.source === "pos" ? "Walk-in Customer" : "Customer");
      const orderCode = generateOrderCode(orders.length);

      if (mode === "supabase" && supabase) {
        // Order online wajib lewat RPC server agar harga divalidasi di DB & tidak butuh SELECT orders
        if (input.source === "online") {
          const { data: rpcOrder, error: rpcErr } = await supabase.rpc(
            "create_online_order",
            {
              p_order_type: input.orderType,
              p_customer_name: customerName,
              p_notes: input.notes.trim(),
              p_items: builtItems.map((i) => ({
                productId: i.productId,
                qty: i.qty,
              })),
            }
          );

          if (rpcErr || !rpcOrder) {
            return {
              ok: false,
              message: rpcErr?.message || "Gagal menyimpan pesanan.",
            };
          }

          const created = rpcOrder as Order;
          if (session) setOrders((prev) => [created, ...prev]);
          return { ok: true, order: created };
        }

        const uniqueCode = `EC-${Date.now().toString().slice(-5)}`;
        const { data: orderRow, error: orderErr } = await supabase
          .from("orders")
          .insert({
            order_code: uniqueCode,
            source: input.source,
            order_type: input.orderType,
            customer_name: customerName,
            notes: input.notes.trim(),
            payment_method: input.paymentMethod,
            payment_amount: paymentAmount,
            change_amount: changeAmount,
            total_amount: totalAmount,
            status: initialStatus,
          })
          .select()
          .single();

        if (orderErr || !orderRow) {
          return { ok: false, message: orderErr?.message || "Gagal menyimpan pesanan." };
        }

        const { error: itemsErr } = await supabase.from("order_items").insert(
          builtItems.map((item) => ({
            order_id: orderRow.id,
            product_id: item.productId,
            product_name: item.productName,
            unit_price: item.unitPrice,
            qty: item.qty,
            subtotal: item.subtotal,
          }))
        );

        if (itemsErr) {
          return { ok: false, message: itemsErr.message };
        }

        const created: Order = {
          id: orderRow.id,
          orderCode: orderRow.order_code,
          source: orderRow.source,
          orderType: orderRow.order_type,
          customerName: orderRow.customer_name,
          notes: orderRow.notes || "",
          paymentMethod: orderRow.payment_method,
          paymentAmount: Number(orderRow.payment_amount || 0),
          changeAmount: Number(orderRow.change_amount || 0),
          totalAmount: Number(orderRow.total_amount || 0),
          status: orderRow.status,
          items: builtItems,
          createdAt: orderRow.created_at,
        };

        if (session) setOrders((prev) => [created, ...prev]);
        return { ok: true, order: created };
      }

      // Local Mode
      const created: Order = {
        id: `ord-${Date.now()}`,
        orderCode,
        source: input.source,
        orderType: input.orderType,
        customerName,
        notes: input.notes.trim(),
        paymentMethod: input.paymentMethod,
        paymentAmount,
        changeAmount,
        totalAmount,
        status: initialStatus,
        items: builtItems,
        createdAt: new Date().toISOString(),
      };
      const nextOrders = [created, ...orders];
      setOrders(nextOrders);
      writeStorage(KEYS.orders, nextOrders);
      return { ok: true, order: created };
    },
    [getProduct, mode, orders, session]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (mode === "supabase" && supabase) {
        await supabase.from("orders").update({ status }).eq("id", orderId);
      }
      setOrders((prev) => {
        const next = prev.map((o) => (o.id === orderId ? { ...o, status } : o));
        if (mode === "local") writeStorage(KEYS.orders, next);
        return next;
      });
    },
    [mode]
  );

  const toggleProductAvailability = useCallback(
    async (productId: string) => {
      const target = getProduct(productId);
      if (!target) return;
      const nextAvailable = !target.available;

      if (mode === "supabase" && supabase) {
        await supabase
          .from("products")
          .update({ available: nextAvailable, updated_at: new Date().toISOString() })
          .eq("id", productId);
      }

      setProducts((prev) => {
        const next = prev.map((p) =>
          p.id === productId ? { ...p, available: nextAvailable } : p
        );
        if (mode === "local") writeStorage(KEYS.products, next);
        return next;
      });
    },
    [getProduct, mode]
  );

  const updateProductPrice = useCallback(
    async (productId: string, price: number) => {
      const cleanPrice = Math.max(0, Math.round(price));
      if (mode === "supabase" && supabase) {
        await supabase
          .from("products")
          .update({ price: cleanPrice, updated_at: new Date().toISOString() })
          .eq("id", productId);
      }
      setProducts((prev) => {
        const next = prev.map((p) =>
          p.id === productId
            ? { ...p, price: cleanPrice, priceLabel: formatIDR(cleanPrice) }
            : p
        );
        if (mode === "local") writeStorage(KEYS.products, next);
        return next;
      });
    },
    [mode]
  );

  const addProduct = useCallback(
    async (input: {
      name: string;
      price: number;
      category: string;
      shortDescription: string;
      image: string;
    }) => {
      const slug = input.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (!slug) return { ok: false, message: "Nama produk tidak valid." };
      if (products.some((p) => p.id === slug)) {
        return { ok: false, message: "Menu dengan nama serupa sudah ada." };
      }

      const cleanPrice = Math.max(0, Math.round(input.price));
      const newProduct: Product = {
        id: slug,
        name: input.name.trim(),
        price: cleanPrice,
        priceLabel: formatIDR(cleanPrice),
        category: input.category.trim() || "Signature Menu",
        shortDescription:
          input.shortDescription.trim() || "Fresh handcrafted chocolate drink.",
        description:
          input.shortDescription.trim() || "Fresh handcrafted chocolate drink.",
        bestFor: "Everyday drink",
        tasteProfile: "Rich chocolate",
        size: "Regular",
        topping: "-",
        serving: "Cold / Ice",
        image: input.image || "/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png",
        gallery: [
          input.image || "/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png",
        ],
        available: true,
      };

      if (mode === "supabase" && supabase) {
        const { error } = await supabase.from("products").insert({
          id: newProduct.id,
          name: newProduct.name,
          price: newProduct.price,
          category: newProduct.category,
          short_description: newProduct.shortDescription,
          description: newProduct.description,
          best_for: newProduct.bestFor,
          taste_profile: newProduct.tasteProfile,
          size: newProduct.size,
          topping: newProduct.topping,
          serving: newProduct.serving,
          image: newProduct.image,
          gallery: newProduct.gallery,
          available: true,
          sort_order: products.length + 1,
        });
        if (error) return { ok: false, message: error.message };
      }

      const next = [...products, newProduct];
      setProducts(next);
      if (mode === "local") writeStorage(KEYS.products, next);
      return { ok: true };
    },
    [mode, products]
  );

  const addReview = useCallback(
    async (input: {
      productId: string;
      name: string;
      email: string;
      rating: number;
      comment: string;
    }) => {
      if (mode === "supabase" && supabase) {
        const { error } = await supabase.from("store_reviews").insert({
          product_id: input.productId,
          name: input.name.trim(),
          email: input.email.trim(),
          rating: input.rating,
          comment: input.comment.trim(),
        });
        if (error) return { ok: false, message: error.message };
        await fetchSupabaseReviews();
        return { ok: true };
      }

      const newReview: ProductReview = {
        id: `rev-${Date.now()}`,
        productId: input.productId,
        name: input.name.trim(),
        email: input.email.trim(),
        rating: input.rating,
        comment: input.comment.trim(),
        createdAt: new Date().toLocaleDateString("id-ID"),
      };
      const next = [newReview, ...reviews];
      setReviews(next);
      writeStorage(KEYS.reviews, next);
      return { ok: true };
    },
    [fetchSupabaseReviews, mode, reviews]
  );

  const refreshOrders = useCallback(async () => {
    if (mode === "supabase") {
      await fetchSupabaseOrders();
    } else {
      setOrders(readStorage(KEYS.orders, []));
    }
  }, [fetchSupabaseOrders, mode]);

  const value = useMemo(
    () => ({
      mode,
      products,
      orders,
      reviews,
      session,
      loading,
      getProduct,
      loginAdmin,
      logoutAdmin,
      resetAdminPassword,
      createOrder,
      updateOrderStatus,
      toggleProductAvailability,
      updateProductPrice,
      addProduct,
      addReview,
      refreshOrders,
    }),
    [
      mode,
      products,
      orders,
      reviews,
      session,
      loading,
      getProduct,
      loginAdmin,
      logoutAdmin,
      resetAdminPassword,
      createOrder,
      updateOrderStatus,
      toggleProductAvailability,
      updateProductPrice,
      addProduct,
      addReview,
      refreshOrders,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
