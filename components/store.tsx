"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { seedCategories, seedProducts, seedSettings } from "@/lib/seed";
import type { AdminNotification, CartItem, Category, Order, Product, Settings } from "@/lib/types";

export const clerkOn = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

type Lang = "en" | "bn";
const dict = {
  en: { shop: "Shop", categories: "Categories", size: "Size Guide", about: "About", contact: "Contact", request: "REQUEST ORDER", signin: "Sign in", explore: "SHOP COLLECTION", messenger: "ORDER ON MESSENGER", featured: "Featured Collection", view: "View Details", cart: "Cart", checkout: "Checkout" },
  bn: { shop: "শপ", categories: "ক্যাটাগরি", size: "সাইজ গাইড", about: "আমাদের সম্পর্কে", contact: "যোগাযোগ", request: "অর্ডার করুন", signin: "লগইন", explore: "কালেকশন দেখুন", messenger: "মেসেঞ্জারে অর্ডার", featured: "ফিচার্ড কালেকশন", view: "বিস্তারিত দেখুন", cart: "কার্ট", checkout: "চেকআউট" },
} as const;
export type DictKey = keyof typeof dict.en;

type Store = {
  products: Product[]; categories: Category[]; settings: Settings; orders: Order[];
  notifications: AdminNotification[]; setNotifications: (n: AdminNotification[]) => void;
  addNotification: (n: AdminNotification) => void;
  cart: CartItem[]; lang: Lang; liveDb: boolean; ready: boolean;
  t: (k: DictKey) => string; setLang: (l: Lang) => void;
  setProducts: (p: Product[]) => void; setCategories: (c: Category[]) => void;
  setSettings: (s: Settings) => void; setOrders: (o: Order[]) => void;
  addToCart: (i: CartItem) => void; updateCart: (idx: number, qty: number) => void;
  removeCart: (idx: number) => void; clearCart: () => void;
  cartCount: number; requestProduct: Product | null; setRequestProduct: (p: Product | null) => void;
  cartOpen: boolean; setCartOpen: (b: boolean) => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error("store missing"); return s; };

const KEY = "ar-leather-v2";
export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProductsState] = useState<Product[]>(seedProducts);
  const [categories, setCategoriesState] = useState<Category[]>(seedCategories);
  const [settings, setSettingsState] = useState<Settings>(seedSettings);
  const [orders, setOrdersState] = useState<Order[]>([]);
  const [notifications, setNotificationsState] = useState<AdminNotification[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lang, setLangState] = useState<Lang>("en");
  const [liveDb, setLiveDb] = useState(false);
  const [ready, setReady] = useState(false);
  const [requestProduct, setRequestProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const liveRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.products?.length) setProductsState(d.products);
        if (d.categories?.length) setCategoriesState(d.categories);
        if (d.settings) setSettingsState({ ...seedSettings, ...d.settings });
        if (d.orders) setOrdersState(d.orders);
        if (d.notifications) setNotificationsState(d.notifications);
        if (d.cart) setCart(d.cart);
        if (d.lang) setLangState(d.lang);
      }
    } catch { /* ignore */ }
    fetch("/api/bootstrap").then((r) => r.json()).then((d) => {
      if (d.live) { liveRef.current = true; setLiveDb(true); }
      if (d.products?.length) setProductsState(d.products);
      if (d.categories?.length) setCategoriesState(d.categories);
      if (d.settings) setSettingsState({ ...seedSettings, ...d.settings });
      if (d.live) fetch("/api/orders").then((r) => r.json()).then((o) => { if (o.orders) setOrdersState(o.orders); }).catch(() => {});     
      if (d.notifications) setNotificationsState((prev) => {
        const ids = new Set(prev.map((n) => n.id));
        return [...d.notifications.filter((n: AdminNotification) => !ids.has(n.id)), ...prev];
      });
    }).catch(() => {}).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ products, categories, settings, orders, notifications, cart, lang })); } catch { /* ignore */ }
  }, [products, categories, settings, orders, notifications, cart, lang, ready]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const value = useMemo<Store>(() => ({
    products, categories, settings, orders, notifications, cart, lang, liveDb, ready,
    setNotifications: setNotificationsState,
    addNotification: (n) => setNotificationsState((prev) => prev.some((x) => x.id === n.id) ? prev : [n, ...prev]),
    t: (k) => dict[lang][k], setLang,
    setProducts: setProductsState, setCategories: setCategoriesState,
    setSettings: setSettingsState, setOrders: setOrdersState,
    addToCart: (i) => setCart((c) => {
      const idx = c.findIndex((x) => x.productId === i.productId && x.size === i.size && x.colour === i.colour);
      if (idx >= 0) { const n = [...c]; n[idx] = { ...n[idx], qty: Math.min(5, n[idx].qty + i.qty) }; return n; }
      return [...c, i];
    }),
    updateCart: (idx, qty) => setCart((c) => c.map((x, i) => (i === idx ? { ...x, qty: Math.max(1, Math.min(5, qty)) } : x))),
    removeCart: (idx) => setCart((c) => c.filter((_, i) => i !== idx)),
    clearCart: () => setCart([]),
    cartCount: cart.reduce((a, x) => a + x.qty, 0),
    requestProduct, setRequestProduct, cartOpen, setCartOpen,
  }), [products, categories, settings, orders, notifications, cart, lang, liveDb, ready, setLang, requestProduct, cartOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
