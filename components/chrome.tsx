"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Camera, Menu, MessageCircle, Minus, Phone, Plus, Search, ShoppingBag, TrendingUp, X } from "lucide-react";
import { Show, UserButton } from "@clerk/nextjs";
import { clerkOn, useStore } from "./store";
import { DeliveryFields, ProductImage, ShoeArt } from "./ui";

import { money, productColours, type Order, type Product } from "@/lib/types";
import { categoryName, colourName } from "@/lib/i18n";

export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useStore();
  const parts = settings.brandName.trim().split(/\s+/);
  const first = (parts[0] || "Salma").toUpperCase();
  const rest = parts.slice(1).join(" ").toUpperCase() || "SIGNATURE";
  const initials = parts.map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "SS";
  return (
    <Link href="/" aria-label={settings.brandName} className={`flex flex-col items-center leading-none ${light ? "text-[#f6f1ea]" : "text-[#291a10]"}`}>
      <span className="grid h-7 w-7 place-items-center rounded-full border border-[#b08a4f] text-[10px] font-bold tracking-wider text-[#b08a4f]">{initials}</span>
      <span className="mt-1 font-serif text-[17px] tracking-[.28em]">{first}</span>
      <span className="text-[8px] tracking-[.42em] text-[#a97c46]">{rest}</span>
    </Link>
  );
}

export function Header() {
  const { t, lang, setLang, cartCount, setCartOpen, products, categories, setRequestProduct } = useStore();
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const nav = [
    { href: "/shop", label: t("shop") }, { href: "/categories", label: t("categories") },
    { href: "/size-guide", label: t("size") }, { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") }, { href: "/track", label: t("trackOrder") },
  ];
  const results = useMemo(() => q.trim() ? products.filter((p) => p.active && (p.name + " " + p.category + " " + p.colour).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [], [q, products]);
  const popular = useMemo(() => products.filter((p) => p.active && p.featured).slice(0, 4), [products]);
  const groups = useMemo(() => [...new Set(categories.map((c) => c.group || c.name))], [categories]);
  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSearchOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [searchOpen]);
  const goSearch = () => { router.push(`/shop?q=${encodeURIComponent(q.trim())}`); setSearchOpen(false); };
  return (
    <header className="sticky top-0 z-40 border-b border-[#291a10]/10 bg-[#f3ead9]/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-3 px-4">
        <button className="lg:hidden" onClick={() => setMenu(!menu)} aria-label={t("menu")}><Menu size={22} /></button>
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`text-[14px] font-medium hover:text-[#a97c46] ${path === n.href ? "underline underline-offset-8 decoration-[#b08a4f]" : ""}`}>{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <button onClick={() => setSearchOpen(!searchOpen)} aria-label={t("search")}><Search size={18} /></button>
          <div className="hidden overflow-hidden rounded border border-[#291a10]/25 text-[11px] font-bold sm:flex">
            <button onClick={() => setLang("en")} className={`px-2 py-1 ${lang === "en" ? "bg-[#291a10] text-white" : ""}`}>EN</button>
            <button onClick={() => setLang("bn")} className={`px-2 py-1 ${lang === "bn" ? "bg-[#291a10] text-white" : ""}`}>বাংলা</button>
          </div>
          <button onClick={() => setCartOpen(true)} className="relative" aria-label={t("cart")}>
            <ShoppingBag size={19} />
            {cartCount > 0 && <span className="absolute -right-2 -top-2 grid h-4 w-4 place-items-center rounded-full bg-[#b08a4f] text-[10px] font-bold text-white">{cartCount}</span>}
          </button>
          {clerkOn ? (
            <>
              <Show when="signed-out"><Link href="/sign-in" className="hidden text-[13px] font-semibold md:block">{t("signin")}</Link></Show>
              <Show when="signed-in"><UserButton /></Show>
            </>
          ) : <Link href="/sign-in" className="hidden text-[13px] font-semibold md:block">{t("signin")}</Link>}
          <button onClick={() => setRequestProduct(products.find((p) => p.active) || null)} className="btn-dark hidden items-center gap-2 px-4 py-2.5 text-[12px] md:flex">
            {t("request")} <ArrowRight size={14} />
          </button>
        </div>
      </div>
      {searchOpen && (
        <div className="fixed inset-0 z-50">
          <div className="search-overlay absolute inset-0 bg-[#1b100a]/60 backdrop-blur-sm" onClick={() => setSearchOpen(false)} />
          <div className="search-pop relative mx-auto mt-[8vh] w-[92%] max-w-xl overflow-hidden rounded-2xl bg-[#fdfaf4] shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[#291a10]/10 px-5 py-4">
              <Search size={20} className="shrink-0 text-[#a97c46]" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPlaceholder")}
                className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#7d6a58]"
                onKeyDown={(e) => { if (e.key === "Enter") goSearch(); }} />
              <button onClick={() => setSearchOpen(false)} aria-label={t("close")} className="shrink-0 rounded-full border border-[#291a10]/20 p-1.5 transition hover:bg-[#291a10] hover:text-white"><X size={16} /></button>
            </div>
            <div className="max-h-[62vh] overflow-y-auto p-3">
              {q.trim() ? (
                results.length ? (
                  <>
                    {results.map((p) => (
                      <Link key={p.id} href={`/product/${p.slug}`} onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-[#f1e8d8]">
                        <span className="h-14 w-16 shrink-0 overflow-hidden rounded-lg [&>*]:!h-full"><ProductImage p={p} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-serif text-[16px]">{p.name}</span>
                          <span className="block text-[12px] text-[#7d6a58]">{categoryName(lang, p.category)} · {colourName(lang, p.colour)}</span>
                        </span>
                        <span className="shrink-0 font-serif text-[16px]">{money(p.price)}</span>
                      </Link>
                    ))}
                    <button onClick={goSearch} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#291a10] py-3 text-[13px] font-bold uppercase tracking-wide text-white transition hover:bg-[#3d2716]">
                      {t("seeAllResults")} <ArrowRight size={15} />
                    </button>
                  </>
                ) : <p className="px-3 py-6 text-center text-sm text-[#7d6a58]">{t("noSearchResults")}</p>
              ) : (
                <>
                  <p className="flex items-center gap-1.5 px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-[.16em] text-[#a97c46]"><TrendingUp size={13} /> {t("popularSearches")}</p>
                  <div className="flex flex-wrap gap-1.5 px-3 pb-3">
                    {groups.map((g) => (
                      <Link key={g} href={`/shop?cat=${encodeURIComponent(g)}`} onClick={() => setSearchOpen(false)}
                        className="rounded-full border border-[#291a10]/25 px-3 py-1.5 text-[12.5px] font-semibold transition hover:bg-[#291a10] hover:text-white">{categoryName(lang, g)}</Link>
                    ))}
                  </div>
                  {popular.map((p) => (
                    <Link key={p.id} href={`/product/${p.slug}`} onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-[#f1e8d8]">
                      <span className="h-14 w-16 shrink-0 overflow-hidden rounded-lg [&>*]:!h-full"><ProductImage p={p} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-serif text-[16px]">{p.name}</span>
                        <span className="block text-[12px] text-[#7d6a58]">{categoryName(lang, p.category)} · {colourName(lang, p.colour)}</span>
                      </span>
                      <span className="shrink-0 font-serif text-[16px]">{money(p.price)}</span>
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {menu && (
        <nav className="border-t border-[#291a10]/10 bg-[#f8f3ea] px-4 py-3 lg:hidden">
          {nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className="block py-2 font-medium">{n.label}</Link>)}
          <Link href="/sign-in" className="block py-2 font-medium">{t("signin")}</Link>
          <button onClick={() => { setMenu(false); setRequestProduct(products.find((p) => p.active) || null); }} className="block py-2 font-medium">{t("request")}</button>
          <Link href="/admin" className="block py-2 font-medium">Admin</Link>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const { settings, categories, t, lang } = useStore();
  const groups = [...new Set(categories.map((c) => c.group || c.name))];
  return (
    <footer className="bg-[#1b100a] text-[#e8dcc8]">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-14 md:grid-cols-4">
        <div><Logo light /><p className="mt-4 text-sm text-[#cbb894]">{settings.tagline}</p></div>
        <div><h4 className="eyebrow">{t("shop")}</h4>{groups.map((c) => <Link key={c} href={`/shop?cat=${encodeURIComponent(c)}`} className="mt-2 block text-sm hover:text-white">{categoryName(lang, c)}</Link>)}</div>
        <div><h4 className="eyebrow">{t("help")}</h4>
          <Link href="/size-guide" className="mt-2 block text-sm hover:text-white">{t("size")}</Link>
          <Link href="/account/orders" className="mt-2 block text-sm hover:text-white">{t("myOrders")}</Link>
          <Link href="/track" className="mt-2 block text-sm hover:text-white">{t("trackOrder")}</Link>
          <Link href="/delivery" className="mt-2 block text-sm hover:text-white">{t("deliveryInfo")}</Link>
          <Link href="/refund" className="mt-2 block text-sm hover:text-white">{t("refund")}</Link>
          <Link href="/terms" className="mt-2 block text-sm hover:text-white">{t("terms")}</Link>
          <Link href="/privacy" className="mt-2 block text-sm hover:text-white">{t("privacy")}</Link>
          <Link href="/about" className="mt-2 block text-sm hover:text-white">{t("about")}</Link>
          <Link href="/admin" className="mt-2 block text-sm hover:text-white">{t("adminPanel")}</Link>
        </div>
        <div><h4 className="eyebrow">{t("contact")}</h4>
          <p className="mt-2 flex items-center gap-2 text-sm"><Phone size={14} /> {settings.phone}</p>
          <p className="mt-2 flex items-center gap-2 text-sm"><Camera size={14} /> {settings.instagram}</p>
          <p className="mt-2 flex items-center gap-2 text-sm"><MessageCircle size={14} /> Messenger {settings.messenger}</p>
          {settings.facebook && <p className="mt-2 flex items-center gap-2 text-sm"><MessageCircle size={14} /> <a href={settings.facebook} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">Facebook — {settings.brandName}</a></p>}
          {settings.email && <p className="mt-2 text-sm"><a href={`mailto:${settings.email}`} className="hover:text-white hover:underline">{settings.email}</a></p>}
          <p className="mt-2 text-sm">{settings.address}</p>
          <p className="mt-2 text-sm text-[#cbb894]">{settings.hours}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-[#a98f68]">© {new Date().getFullYear()} {settings.brandName} · {t("codAcrossBd")}</div>
    </footer>
  );
}

export function ChatBubble() {
  const { settings, t } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-64 rounded-xl border border-[#291a10]/15 bg-[#f8f3ea] p-4 shadow-xl fade-up">
          <p className="font-serif text-lg">{t("talkTo", { brand: settings.brandName })}</p>
          <a href={`tel:${settings.phone}`} className="mt-3 flex items-center gap-2 text-sm font-semibold"><Phone size={15} /> {settings.phone}</a>
          <a href="https://m.me/" target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-sm font-semibold"><MessageCircle size={15} /> Messenger {settings.messenger}</a>
          <a href={`https://wa.me/88${settings.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-sm font-semibold"><MessageCircle size={15} /> {t("whatsapp")}</a>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-label="Chat" className="relative grid h-14 w-14 place-items-center rounded-full bg-[#291a10] text-[#e8d5b5] shadow-xl">
        <MessageCircle size={24} /><span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-[#d99a3d]" />
      </button>
    </div>
  );
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, products, updateCart, removeCart, settings, t, lang } = useStore();
  if (!cartOpen) return null;
  const lines = cart.map((c, i) => ({ c, i, p: products.find((x) => x.id === c.productId) })).filter((x) => x.p);
  const subtotal = lines.reduce((a, x) => a + (x.p!.price * x.c.qty), 0);
  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setCartOpen(false)}>
      <aside className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-[#f8f3ea] p-5 fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="font-serif text-2xl">{t("yourCart")}</h2><button onClick={() => setCartOpen(false)}><X /></button></div>
        {lines.length === 0 && <p className="mt-8 text-[#7d6a58]">{t("cartEmpty")}</p>}
        {lines.map(({ c, i, p }) => (
          <div key={i} className="mt-4 flex gap-3 rounded-lg border border-[#291a10]/10 bg-white/50 p-3">
            <div className="grid h-16 w-20 shrink-0 place-items-center rounded bg-[#291a10]"><ShoeArt className="w-16" /></div>
            <div className="flex-1">
              <p className="font-serif">{p!.name}</p>
              <p className="text-xs text-[#7d6a58]">{t("sizeWord")} {c.size} · {colourName(lang, c.colour)}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <button onClick={() => updateCart(i, c.qty - 1)}><Minus size={14} /></button>{c.qty}
                  <button onClick={() => updateCart(i, c.qty + 1)}><Plus size={14} /></button>
                </span>
                <b>{money(p!.price * c.qty)}</b>
              </div>
              <button onClick={() => removeCart(i)} className="mt-1 text-xs text-red-800 underline">{t("remove")}</button>
            </div>
          </div>
        ))}
        {lines.length > 0 && <>
          <p className="mt-5 flex justify-between"><span>{t("subtotal")}</span><b>{money(subtotal)}</b></p>
          <p className="text-xs text-[#7d6a58]">{t("deliveryNote", { inside: money(settings.deliveryInside), outside: money(settings.deliveryOutside) })}</p>
          <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-dark mt-4 block py-3 text-center text-sm uppercase">{t("checkoutCod")}</Link>
          <Link href="/cart" onClick={() => setCartOpen(false)} className="btn-outline mt-2 block py-3 text-center text-sm">{t("viewCart")}</Link>
        </>}
      </aside>
    </div>
  );
}

export function RequestModal() {
  const { requestProduct: p, setRequestProduct, orders, setOrders, settings, addNotification, t, lang } = useStore();
  const [size, setSize] = useState<string | null>(null);
  const [colour, setColour] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!p) return null;
  const colours = productColours(p);
  const activeColour = colour && colours.some((c) => c.colour === colour) ? colour : colours[0]?.colour;
  const colourVariants = p.variants.filter((v) => v.colour === activeColour);
  const close = () => { setRequestProduct(null); setDone(null); setSize(null); setColour(null); setQty(1); setError(""); setNotice(""); };
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    if (!size) { setError(t("chooseSizeError")); return; }
    const f = new FormData(e.currentTarget);
    const payload = {
      customerName: String(f.get("name") || ""), phone: String(f.get("phone") || ""),
      altPhone: String(f.get("altPhone") || ""),
      email: String(f.get("email") || ""), division: String(f.get("division") || ""),
      district: String(f.get("district") || "Dhaka"), area: String(f.get("area") || ""),
      address: String(f.get("address") || ""), postcode: String(f.get("postcode") || ""),
      notes: String(f.get("notes") || ""),
      payment: String(f.get("payment") || "Cash on Delivery"), consent: f.get("consent") === "on",
      source: "request" as const,
      items: [{ productId: p!.id, name: p!.name, size, colour: activeColour || p!.colour, qty, price: p!.price }],
    };
    setBusy(true);
    try {
      const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || t("submitError"));
      const delivery = payload.district === "Dhaka" ? settings.deliveryInside : settings.deliveryOutside;
      const order: Order = { id: d.id, number: d.number, ...payload, email: payload.email || undefined,
        altPhone: payload.altPhone || undefined, division: payload.division || undefined,
        area: payload.area || undefined, postcode: payload.postcode || undefined,
        notes: payload.notes || undefined,
        subtotal: d.subtotal ?? p!.price * qty, discount: d.discount ?? 0,
        delivery: d.delivery ?? delivery, total: d.total ?? p!.price * qty + delivery,
        status: "pending", createdAt: new Date().toISOString() };
      setOrders([order, ...orders]); if (d.notification) addNotification(d.notification); setDone(d.number);
    } catch (err) { setError(err instanceof Error ? err.message : t("somethingWrong")); }
    setBusy(false);
  }
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 p-3 md:p-6" onClick={close}>
      <div className="mx-auto my-4 w-full max-w-[620px] overflow-hidden rounded-lg bg-[#f3ead9] shadow-2xl fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between bg-[#291a10] px-6 py-4 text-[#f6f1ea]">
          <div><h2 className="font-serif text-[22px]">{t("requestTitle")}</h2>
          <p className="text-xs text-[#cbb894]">{t("requestSub")}</p></div>
          <button onClick={close} aria-label="Close"><X /></button>
        </div>
        {done ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="mx-auto text-[#7a5a2e]" size={52} />
            <h3 className="font-serif mt-4 text-2xl">{t("requestReceived")}</h3>
            <p className="mt-2 text-sm text-[#7d6a58]">{t("requestReceivedText", { number: done })}</p>
            <button onClick={close} className="btn-dark mt-6 px-8 py-3 text-sm uppercase">{t("continueShopping")}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="max-h-[78vh] overflow-y-auto px-6 py-5">
            <div className="flex items-center gap-4 rounded-md border border-[#291a10]/10 bg-[#f8f3ea] p-3">
              <div className="grid h-16 w-20 place-items-center rounded bg-[#291a10]"><ShoeArt className="w-16" /></div>
              <div><p className="text-[10px] font-bold tracking-[.16em] text-[#a97c46]">{p.id.toUpperCase()} • {categoryName(lang, p.category).toUpperCase()}</p>
              <p className="font-serif text-lg">{p.name}</p><p className="text-sm">{money(p.price)} <span className="text-[10px] text-[#a97c46]">{t("demoPrice")}</span></p></div>
            </div>
            <div className="mt-5">
              <span className="label">{t("chooseColour")}: {activeColour ? colourName(lang, activeColour) : ""}</span>
              <div className="flex flex-wrap gap-2">
                {colours.map((c) => {
                  const soldOut = p.variants.filter((v) => v.colour === c.colour).every((v) => v.stock <= 0);
                  return (
                    <button type="button" key={c.colour} title={c.colour}
                      onClick={() => { setColour(c.colour); setSize(null); setNotice(soldOut ? t("colourUnavailable") : ""); }}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition hover:border-[#291a10] ${activeColour === c.colour ? "border-[#291a10] bg-[#291a10] text-white" : "border-[#291a10]/25 bg-[#fdfaf4]"} ${soldOut ? "opacity-45" : ""}`}>
                      <span className="h-4 w-4 rounded-full border border-black/25" style={{ background: c.colourHex }} />
                      {colourName(lang, c.colour)}{soldOut ? ` · ${t("outOfStock")}` : ""}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-5"><span className="label">{t("chooseSize")} *</span>
              <div className="flex flex-wrap gap-2">
                {colourVariants.map((v) => (
                  <button type="button" key={v.id}
                    onClick={() => { if (v.stock <= 0) { setNotice(t("sizeUnavailable")); return; } setSize(v.size); setNotice(v.stock <= 3 ? t("sizeStockLeft", { n: v.stock, size: v.size }) : ""); }}
                    className={`h-10 min-w-11 px-2 rounded border text-sm font-semibold transition ${size === v.size ? "bg-[#291a10] text-white" : "bg-[#fdfaf4] border-[#291a10]/25 hover:border-[#291a10]"} ${v.stock <= 0 ? "opacity-35 line-through" : ""}`}>{v.size}</button>
                ))}
              </div>
              {notice && <p className="mt-2 rounded bg-[#f8ecd4] px-3 py-2 text-[13px] font-medium text-[#6b4a1f]">⚠ {notice}</p>}
            </div>
            <div className="mt-5"><span className="label">{t("quantity")}</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-4 rounded border border-[#291a10]/25 bg-[#fdfaf4] px-3 py-2">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} /></button>{qty}
                  <button type="button" onClick={() => setQty(Math.min(5, qty + 1))}><Plus size={14} /></button>
                </span><span className="text-xs text-[#7d6a58]">{t("maxPerRequest")}</span>
              </div>
            </div>
            <h3 className="mt-7 text-[12px] font-bold tracking-[.14em]">{t("customerDeliveryInfo").toUpperCase()}</h3>
            <DeliveryFields />
            <div className="mt-4 space-y-2 text-sm">
              <label className="flex gap-2"><input type="radio" name="payment" value="Cash on Delivery" defaultChecked /> {t("cod")}</label>
              <label className="flex gap-2"><input type="radio" name="payment" value="Confirm by phone first" /> {t("confirmByPhone")}</label>
              <label className="flex gap-2"><input type="checkbox" name="consent" required /> {t("consent")}</label>
            </div>
            {error && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-900">{error}</p>}
            <button disabled={busy} className="btn-dark mt-5 w-full py-3.5 text-sm uppercase disabled:opacity-50">{busy ? t("submitting") : t("submitRequest")}</button>
            <a href="https://m.me/" target="_blank" rel="noreferrer" className="btn-outline mt-2 block py-3 text-center text-sm">{t("orderViaMessenger")}</a>
          </form>
        )}
      </div>
    </div>
  );
}
