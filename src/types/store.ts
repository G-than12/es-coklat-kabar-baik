export type ProductSlug = string;

export interface Product {
  id: ProductSlug;
  name: string;
  price: number;
  priceLabel: string;
  category: string;
  shortDescription: string;
  description: string;
  bestFor: string;
  tasteProfile: string;
  size: string;
  topping: string;
  serving: string;
  image: string;
  gallery: string[];
  available: boolean;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  subtitle: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  initial: string;
  quote: string;
  rating: number;
}

export interface CartItem {
  productId: ProductSlug;
  qty: number;
}

export interface ProductReview {
  id: string;
  productId: ProductSlug;
  name: string;
  email: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export type OrderSource = "online" | "pos";
export type OrderType = "dine_in" | "takeaway";
export type Outlet = "pekalongan" | "batang";
export type PaymentMethod = "tunai" | "qris" | "transfer" | "belum_bayar";
export type OrderStatus = "pending" | "preparing" | "completed" | "cancelled";

export interface OrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  qty: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderCode: string;
  source: OrderSource;
  outlet: Outlet;
  orderType: OrderType;
  customerName: string;
  notes: string;
  paymentMethod: PaymentMethod;
  paymentAmount: number;
  changeAmount: number;
  totalAmount: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export interface CreateOrderInput {
  source: OrderSource;
  outlet: Outlet;
  orderType: OrderType;
  customerName: string;
  notes: string;
  paymentMethod: PaymentMethod;
  paymentAmount?: number;
  items: Array<{ productId: string; qty: number }>;
}

export interface AdminSession {
  email: string;
  mode: "supabase" | "local";
}
