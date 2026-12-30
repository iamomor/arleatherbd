export type Variant = { id: string; size: string; colour: string; colourHex?: string; stock: number };
export type Product = {
  id: string; slug: string; name: string; category: string; price: number;
  comparePrice?: number | null; colour: string; colourHex: string;
  description: string; details: string; imageUrl?: string | null; images?: string[];
  featured: boolean; active: boolean; variants: Variant[];
};
export type Category = { id: string; name: string; slug: string; description: string; group?: string };
export type OrderItem = { productId: string; name: string; size: string; colour: string; qty: number; price: number };
export type Order = {
  id: string; number: string; customerName: string; phone: string; altPhone?: string; email?: string;
  division?: string; district: string; area?: string; address: string; postcode?: string;
  notes?: string; payment: string;
  items: OrderItem[]; subtotal: number; discount?: number; promoCode?: string; delivery: number; total: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  clerkUserId?: string | null; createdAt: string; source: "request" | "checkout";
};
export type PromoCode = {
  id: string; code: string; type: "percent" | "fixed"; value: number;
  minOrder: number; maxDiscount?: number | null; active: boolean;
  expiresAt?: string | null; usageLimit?: number | null; usedCount: number;
};
export type CartItem = { productId: string; size: string; colour: string; qty: number };
export type Settings = {
  brandName: string; tagline: string; phone: string; instagram: string; messenger: string;
  facebook: string; email: string;
  address: string; heroEyebrow: string; heroTitle1: string; heroTitle2: string; heroText: string;
  story: string; aboutText: string; deliveryInside: number; deliveryOutside: number;
  notificationEmail: string;
  saleActive: boolean; saleEyebrow: string; saleTitle: string; saleSubtitle: string;
  saleDiscountText: string; saleButtonLabel: string; saleButtonLink: string;
  saleImageUrl: string; saleBgColour: string;
  // Optional admin overrides for policy pages (blank = built-in text).
  termsText: string; privacyText: string; refundText: string; deliveryText: string;
  hours: string;
  announcementActive: boolean; announcementMessages: string; announcementMessagesBn: string;
  popupActive: boolean; popupTitle: string; popupTitleBn: string;
  popupSubtitle: string; popupSubtitleBn: string; popupImageUrl: string;
  popupButtonLabel: string; popupButtonLink: string; popupDiscountText: string;
};
/** All photos for a product, primary first (imageUrl kept for compatibility). */
export const productImages = (p: Pick<Product, "imageUrl" | "images">): string[] =>
  [...new Set([p.imageUrl, ...(p.images || [])].filter((u): u is string => Boolean(u && u.trim())))];

export const productColours = (p: Product) =>
  [...new Map(p.variants.map((v) => [v.colour, v.colourHex || p.colourHex])).entries()]
    .map(([colour, colourHex]) => ({ colour, colourHex }));
export type AdminNotification = {
  id: string; orderId?: string; orderNumber: string; title: string; message: string;
  read: boolean; createdAt: string;
};
export const money = (n: number) => "৳" + n.toLocaleString("en-IN");
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const discountPercent = (p: Pick<Product, "price" | "comparePrice">) =>
  p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
export const totalStock = (p: Product) => p.variants.reduce((a, v) => a + v.stock, 0);
