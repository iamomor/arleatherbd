"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { seedCategories, seedProducts, seedSettings } from "@/lib/seed";
import type { AdminNotification, CartItem, Category, Order, Product, Settings } from "@/lib/types";

export const clerkOn = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

import { translate, type DictKey, type Lang } from "@/lib/i18n";
export type { DictKey, Lang };

// Live DB / old localStorage may still carry the previous brand name until
// the brand migration runs — normalize on load so the shop never shows it.
const normalizeSettings = (s: Settings): Settings => {
  const fix = (v: string) => (typeof v === "string" ? v.replace(/AR Leather/g, "Salma Signature") : v);
  return { ...seedSettings, ...s, brandName: fix(s.brandName || seedSettings.brandName),
    tagline: fix(s.tagline || ""), story: fix(s.story || ""), aboutText: fix(s.aboutText || "") };
};

type Store = {
  products: Product[]; categories: Category[]; settings: Settings; orders: Order[];
  notifications: AdminNotification[]; setNotifications: (n: AdminNotification[]) => void;
  addNotification: (n: AdminNotification) => void;
  cart: CartItem[]; lang: Lang; liveDb: boolean; ready: boolean;
  t: (k: DictKey, vars?: Record<string, string | number>) => string; setLang: (l: Lang) => void;
  setProducts: (p: Product[]) => void; setCategories: (c: Category[]) => void;
  setSettings: (s: Settings) => void; setOrders: (o: Order[]) => void;
  addToCart: (i: CartItem) => void; updateCart: (idx: number, qty: number) => void;
  removeCart: (idx: number) => void; clearCart: () => void;
  cartCount: number; requestProduct: Product | null; setRequestProduct: (p: Product | null) => void;
  cartOpen: boolean; setCartOpen: (b: boolean) => void;
  wishlist: string[]; toggleWishlist: (id: string) => void; isWishlisted: (id: string) => boolean;
  quickView: Product | null; setQuickView: (p: Product | null) => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error("store missing"); return s; };

const KEY = "salma-signature-v3";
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
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const liveRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.products?.length) setProductsState(d.products);
        if (d.categories?.length) setCategoriesState(d.categories);
        if (d.settings) setSettingsState(normalizeSettings(d.settings));
        if (d.orders) setOrdersState(d.orders);
        if (d.notifications) setNotificationsState(d.notifications);
        if (d.cart) setCart(d.cart);
        if (Array.isArray(d.wishlist)) setWishlist(d.wishlist);
        if (d.lang) setLangState(d.lang);
      }
    } catch { /* ignore */ }
    fetch("/api/bootstrap").then((r) => r.json()).then((d) => {
      if (d.live) { liveRef.current = true; setLiveDb(true); }
      if (d.products?.length) setProductsState(d.products);
      if (d.categories?.length) setCategoriesState(d.categories);
      if (d.settings) setSettingsState(normalizeSettings(d.settings));
      if (d.live) fetch("/api/orders").then((r) => r.json()).then((o) => { if (o.orders) setOrdersState(o.orders); }).catch(() => {});
      if (d.notifications) setNotificationsState((prev) => {
        const ids = new Set(prev.map((n) => n.id));
        return [...d.notifications.filter((n: AdminNotification) => !ids.has(n.id)), ...prev];
      });
    }).catch(() => {}).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ products, categories, settings, orders, notifications, cart, lang, wishlist })); } catch { /* ignore */ }
  }, [products, categories, settings, orders, notifications, cart, lang, wishlist, ready]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  useEffect(() => { document.documentElement.lang = lang === "bn" ? "bn" : "en"; }, [lang]);
  const value = useMemo<Store>(() => ({
    products, categories, settings, orders, notifications, cart, lang, liveDb, ready,
    setNotifications: setNotificationsState,
    addNotification: (n) => setNotificationsState((prev) => prev.some((x) => x.id === n.id) ? prev : [n, ...prev]),
    t: (k, vars) => translate(lang, k, vars), setLang,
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
    wishlist,
    toggleWishlist: (id) => setWishlist((w) => w.includes(id) ? w.filter((x) => x !== id) : [...w, id]),
    isWishlisted: (id) => wishlist.includes(id),
    quickView, setQuickView,
  }), [products, categories, settings, orders, notifications, cart, lang, liveDb, ready, setLang, requestProduct, cartOpen, wishlist, quickView]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
