import type { GalleryItem, Product, Testimonial } from "../types/store";

export const STORE_INFO = {
  brandName: "Es Coklat Kabar Baik",
  location: "Alun-Alun Pekalongan • Jl. Kyai Sambong, Batang",
  promoText: "Premium Chocolate Drink • Alun-Alun Pekalongan & Batang",
  whatsappNumber: "62895361066847",
  phoneDisplay: "+62 895-3610-66847",
  email: "escoklatkabarbaik@gmail.com",
  instagramUrl: "https://instagram.com/escoklatkabarbaik",
  tiktokUrl: "https://tiktok.com/",
  facebookUrl: "https://facebook.com/",
  outletPekalongan: "Alun-Alun Pekalongan, Jawa Tengah",
  outletBatang: "Jl. Kyai Sambong, Batang, Jawa Tengah",
  homeProduction:
    "Dragon Jaya Travel — Jl. Alun-alun Utara No. 7, Keputran, Pekalongan Timur, Jawa Tengah 51127",
} as const;

export const PRODUCTS: Product[] = [
  {
    id: "original",
    name: "Original Chocolate",
    price: 12000,
    priceLabel: "IDR 12,000",
    category: "Signature Menu",
    shortDescription:
      "Classic chocolate drink with a smooth, comforting taste. Simple recipe, genuine feel.",
    description:
      "Original Chocolate adalah varian klasik dengan rasa cokelat yang halus, sederhana, dan menenangkan. Cocok untuk dinikmati kapan saja.",
    bestFor: "Everyday drink, chill time",
    tasteProfile: "Smooth, classic, comforting",
    size: "Regular",
    topping: "-",
    serving: "Cold / Ice",
    image: "/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png",
    gallery: [
      "/images/Gemini_Generated_Image_9ftlek9ftlek9ftl.png",
      "/images/Gemini_Generated_Image_u2yx1ou2yx1ou2yx.png",
      "/images/Gemini_Generated_Image_4627r04627r04627.png",
    ],
    available: true,
  },
  {
    id: "oreo",
    name: "Oreo Chocolate",
    price: 15000,
    priceLabel: "IDR 15,000",
    category: "Signature Menu",
    shortDescription:
      "Rich chocolate blended with Oreo flavour. Fun, sweet, and satisfying.",
    description:
      "Oreo Chocolate adalah varian cokelat creamy dengan sentuhan rasa Oreo yang manis dan dessert-like. Cocok untuk kamu yang suka cokelat dengan twist yang fun.",
    bestFor: "Sweet tooth, dessert vibe",
    tasteProfile: "Rich, creamy, Oreo twist",
    size: "Regular",
    topping: "Oreo Crumbs",
    serving: "Cold / Ice",
    image: "/images/Gemini_Generated_Image_3cjk7f3cjk7f3cjk.png",
    gallery: [
      "/images/Gemini_Generated_Image_3cjk7f3cjk7f3cjk.png",
      "/images/Gemini_Generated_Image_4627r04627r04627.png",
      "/images/Gemini_Generated_Image_9m8thz9m8thz9m8t.png",
    ],
    available: true,
  },
  {
    id: "cheese",
    name: "Cheese Chocolate",
    price: 15000,
    priceLabel: "IDR 15,000",
    category: "Signature Menu",
    shortDescription:
      "Creamy chocolate with a cheesy note—sweet and savory in one cup.",
    description:
      "Cheese Chocolate adalah perpaduan cokelat creamy dengan rasa keju yang lembut. Hasilnya sweet–salty, cocok buat kamu yang suka aftertaste gurih tapi tetap manis.",
    bestFor: "Sweet-salty lovers, creamy finish",
    tasteProfile: "Chocolate creamy + cheesy note",
    size: "Regular",
    topping: "Cheese Foam / Cheese",
    serving: "Cold / Ice",
    image: "/images/Gemini_Generated_Image_g9td01g9td01g9td.png",
    gallery: [
      "/images/Gemini_Generated_Image_g9td01g9td01g9td.png",
      "/images/Gemini_Generated_Image_9m8thz9m8thz9m8t.png",
      "/images/Gemini_Generated_Image_u2yx1ou2yx1ou2yx.png",
    ],
    available: true,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "moment-1",
    src: "/images/Gemini_Generated_Image_u2yx1ou2yx1ou2yx.png",
    alt: "Moment 1",
    title: "Evening Sip",
    subtitle: "Classic Mood",
  },
  {
    id: "moment-2",
    src: "/images/Gemini_Generated_Image_4627r04627r04627.png",
    alt: "Moment 2",
    title: "Rich Pour",
    subtitle: "Daily Fresh",
  },
  {
    id: "moment-3",
    src: "/images/Gemini_Generated_Image_9m8thz9m8thz9m8t.png",
    alt: "Moment 3",
    title: "Good News Cup",
    subtitle: "Alun-Alun Pekalongan",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t-1",
    name: "Amanda",
    role: "Regular Customer",
    initial: "A",
    quote: "Smooth, rich, and not too sweet. The perfect evening drink.",
    rating: 5,
  },
  {
    id: "t-2",
    name: "Rafi",
    role: "Student",
    initial: "R",
    quote:
      "Fast service and the taste is consistently good. Love the Oreo version.",
    rating: 5,
  },
  {
    id: "t-3",
    name: "Salsa",
    role: "Food Enthusiast",
    initial: "S",
    quote:
      "Great spot near the town square. The cheese topping is a must-try.",
    rating: 5,
  },
];

export function formatIDR(amount: number): string {
  return `IDR ${Number(amount || 0).toLocaleString("en-US")}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function buildWhatsAppOrderUrl(message: string): string {
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}
