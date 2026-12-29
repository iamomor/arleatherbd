"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Camera, Menu, MessageCircle, Minus, Phone, Plus, Search, ShoppingBag, X } from "lucide-react";
import { Show, UserButton } from "@clerk/nextjs";
import { clerkOn, useStore } from "./store";
import { ShoeArt } from "./ui";
import { districts } from "@/lib/seed";
import { money, type Order, type Product } from "@/lib/types";

export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useStore();
  return (
    <Link href="/" className={`flex flex-col items-center leading-none ${light ? "text-[#f6f1ea]" : "text-[#291a10]"}`}>
      <span className="grid h-7 w-7 place-items-center rounded-full border border-[#b08a4f] text-[11px] font-bold text-[#b08a4f]">AR</span>
      <span className="mt-1 font-serif text-[17px] tracking-[.28em]">{settings.brandName.replace(/ leather/i, "").toUpperCase() || "AR"}</span>
      <span className="text-[8px] tracking-[.42em] text-[#a97c46]">LEATHER</span>
    </Link>
  );
}

export function Header() {
  const { t, lang, setLang, cartCount, setCartOpen, products, setRequestProduct } = useStore();
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const nav = [
    { href: "/shop", label: t("shop") }, { href: "/categories", label: t("categories") },
    { href: "/size-guide", label: t("size") }, { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];
  const results = useMemo(() => q ? products.filter((p) => p.active && p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 5) : [], [q, products]);
  return (
    <header className="sticky top-0 z-40 border-b border-[#291a10]/10 bg-[#f3ead9]/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-3 px-4">
        <button className="lg:hidden" onClick={() => setMenu(!menu)} aria-label="Menu"><Menu size={22} /></button>
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`text-[14px] font-medium hover:text-[#a97c46] ${path === n.href ? "underline underline-offset-8 decoration-[#b08a4f]" : ""}`}>{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <button onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search size={18} /></button>
          <div className="hidden overflow-hidden rounded border border-[#291a10]/25 text-[11px] font-bold sm:flex">
            <button onClick={() => setLang("en")} className={`px-2 py-1 ${lang === "en" ? "bg-[#291a10] text-white" : ""}`}>EN</button>
            <button onClick={() => setLang("bn")} className={`px-2 py-1 ${lang === "bn" ? "bg-[#291a10] text-white" : ""}`}>বাংলা</button>
          </div>
          <button onClick={() => setCartOpen(true)} className="relative" aria-label="Cart">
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
        <div className="border-t border-[#291a10]/10 bg-[#f8f3ea] px-4 py-3">
          <div className="mx-auto max-w-[1180px]">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by model name or leather type..." className="input"
              onKeyDown={(e) => { if (e.key === "Enter") { router.push(`/shop?q=${encodeURIComponent(q)}`); setSearchOpen(false); } }} />
            {results.map((p) => <Link key={p.id} href={`/product/${p.slug}`} onClick={() => setSearchOpen(false)} className="block py-2 text-sm hover:text-[#a97c46]">{p.name} — {money(p.price)}</Link>)}
          </div>
        </div>
      )}
      {menu && (
        <nav className="border-t border-[#291a10]/10 bg-[#f8f3ea] px-4 py-3 lg:hidden">
          {nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className="block py-2 font-medium">{n.label}</Link>)}
          <Link href="/sign-in" className="block py-2 font-medium">{t("signin")}</Link>
          <Link href="/admin" className="block py-2 font-medium">Admin</Link>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const { settings, categories } = useStore();
  const groups = [...new Set(categories.map((c) => c.group || c.name))];
  return (
    <footer className="bg-[#1b100a] text-[#e8dcc8]">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-14 md:grid-cols-4">
        <div><Logo light /><p className="mt-4 text-sm text-[#cbb894]">{settings.tagline}</p></div>
        <div><h4 className="eyebrow">Shop</h4>{groups.map((c) => <Link key={c} href={`/shop?cat=${encodeURIComponent(c)}`} className="mt-2 block text-sm hover:text-white">{c}</Link>)}</div>
        <div><h4 className="eyebrow">Help</h4>
          <Link href="/size-guide" className="mt-2 block text-sm">Size Guide</Link>
          <Link href="/account/orders" className="mt-2 block text-sm">My Orders</Link>
          <Link href="/about" className="mt-2 block text-sm">About</Link>
          <Link href="/admin" className="mt-2 block text-sm">Admin Panel</Link>
        </div>
        <div><h4 className="eyebrow">Contact</h4>
          <p className="mt-2 flex items-center gap-2 text-sm"><Phone size={14} /> {settings.phone}</p>
          <p className="mt-2 flex items-center gap-2 text-sm"><Camera size={14} /> {settings.instagram}</p>
          <p className="mt-2 flex items-center gap-2 text-sm"><MessageCircle size={14} /> Messenger {settings.messenger}</p>
          <p className="mt-2 text-sm">{settings.address}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-[#a98f68]">© {new Date().getFullYear()} {settings.brandName} · Cash on Delivery available across Bangladesh</div>
    </footer>
  );
}

export function ChatBubble() {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-64 rounded-xl border border-[#291a10]/15 bg-[#f8f3ea] p-4 shadow-xl fade-up">
          <p className="font-serif text-lg">Talk to {settings.brandName}</p>
          <a href={`tel:${settings.phone}`} className="mt-3 flex items-center gap-2 text-sm font-semibold"><Phone size={15} /> {settings.phone}</a>
          <a href="https://m.me/" target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-sm font-semibold"><MessageCircle size={15} /> Messenger {settings.messenger}</a>
          <a href={`https://wa.me/88${settings.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-sm font-semibold"><MessageCircle size={15} /> WhatsApp</a>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-label="Chat" className="relative grid h-14 w-14 place-items-center rounded-full bg-[#291a10] text-[#e8d5b5] shadow-xl">
        <MessageCircle size={24} /><span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-[#d99a3d]" />
      </button>
    </div>
  );
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, products, updateCart, removeCart, settings } = useStore();
  if (!cartOpen) return null;
  const lines = cart.map((c, i) => ({ c, i, p: products.find((x) => x.id === c.productId) })).filter((x) => x.p);
  const subtotal = lines.reduce((a, x) => a + (x.p!.price * x.c.qty), 0);
  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setCartOpen(false)}>
      <aside className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-[#f8f3ea] p-5 fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="font-serif text-2xl">Your Cart</h2><button onClick={() => setCartOpen(false)}><X /></button></div>
        {lines.length === 0 && <p className="mt-8 text-[#7d6a58]">Your cart is empty.</p>}
        {lines.map(({ c, i, p }) => (
          <div key={i} className="mt-4 flex gap-3 rounded-lg border border-[#291a10]/10 bg-white/50 p-3">
            <div className="grid h-16 w-20 shrink-0 place-items-center rounded bg-[#291a10]"><ShoeArt className="w-16" /></div>
            <div className="flex-1">
              <p className="font-serif">{p!.name}</p>
              <p className="text-xs text-[#7d6a58]">Size {c.size} · {c.colour}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <button onClick={() => updateCart(i, c.qty - 1)}><Minus size={14} /></button>{c.qty}
                  <button onClick={() => updateCart(i, c.qty + 1)}><Plus size={14} /></button>
                </span>
                <b>{money(p!.price * c.qty)}</b>
              </div>
              <button onClick={() => removeCart(i)} className="mt-1 text-xs text-red-800 underline">Remove</button>
            </div>
          </div>
        ))}
        {lines.length > 0 && <>
          <p className="mt-5 flex justify-between"><span>Subtotal</span><b>{money(subtotal)}</b></p>
          <p className="text-xs text-[#7d6a58]">Delivery {money(settings.deliveryInside)} inside Dhaka · {money(settings.deliveryOutside)} outside</p>
          <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-dark mt-4 block py-3 text-center text-sm uppercase">Checkout — Cash on Delivery</Link>
          <Link href="/cart" onClick={() => setCartOpen(false)} className="btn-outline mt-2 block py-3 text-center text-sm">View Cart</Link>
        </>}
      </aside>
    </div>
  );
}

export function RequestModal() {
  const { requestProduct: p, setRequestProduct, orders, setOrders, settings, addNotification } = useStore();
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!p) return null;
  const close = () => { setRequestProduct(null); setDone(null); setSize(null); setQty(1); setError(""); };
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    if (!size) { setError("Please choose a size."); return; }
    const f = new FormData(e.currentTarget);
    const payload = {
      customerName: String(f.get("name") || ""), phone: String(f.get("phone") || ""),
      email: String(f.get("email") || ""), district: String(f.get("district") || "Dhaka"),
      address: String(f.get("address") || ""), notes: String(f.get("notes") || ""),
      payment: String(f.get("payment") || "Cash on Delivery"), consent: f.get("consent") === "on",
      source: "request" as const,
      items: [{ productId: p!.id, name: p!.name, size, colour: p!.colour, qty, price: p!.price }],
    };
    setBusy(true);
    try {
      const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not submit. Check the form and try again.");
      const delivery = payload.district === "Dhaka" ? settings.deliveryInside : settings.deliveryOutside;
      const order: Order = { id: d.id, number: d.number, ...payload, email: payload.email || undefined, notes: payload.notes || undefined,
        subtotal: p!.price * qty, delivery, total: p!.price * qty + delivery, status: "pending", createdAt: new Date().toISOString() };
      setOrders([order, ...orders]); if (d.notification) addNotification(d.notification); setDone(d.number);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    setBusy(false);
  }
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 p-3 md:p-6" onClick={close}>
      <div className="mx-auto my-4 w-full max-w-[620px] overflow-hidden rounded-lg bg-[#f3ead9] shadow-2xl fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between bg-[#291a10] px-6 py-4 text-[#f6f1ea]">
          <div><h2 className="font-serif text-[22px]">Request Order</h2>
          <p className="text-xs text-[#cbb894]">Submit your request. Our team will review stock and contact you directly to confirm.</p></div>
          <button onClick={close} aria-label="Close"><X /></button>
        </div>
        {done ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="mx-auto text-[#7a5a2e]" size={52} />
            <h3 className="font-serif mt-4 text-2xl">Request received</h3>
            <p className="mt-2 text-sm text-[#7d6a58]">Order number <b className="text-[#291a10]">{done}</b>. We will call you to confirm before dispatch.</p>
            <button onClick={close} className="btn-dark mt-6 px-8 py-3 text-sm uppercase">Continue Shopping</button>
          </div>
        ) : (
          <form onSubmit={submit} className="max-h-[78vh] overflow-y-auto px-6 py-5">
            <div className="flex items-center gap-4 rounded-md border border-[#291a10]/10 bg-[#f8f3ea] p-3">
              <div className="grid h-16 w-20 place-items-center rounded bg-[#291a10]"><ShoeArt className="w-16" /></div>
              <div><p className="text-[10px] font-bold tracking-[.16em] text-[#a97c46]">{p.id.toUpperCase()} • {p.category.toUpperCase()}</p>
              <p className="font-serif text-lg">{p.name}</p><p className="text-sm">{money(p.price)} <span className="text-[10px] text-[#a97c46]">(DEMO PRICE)</span></p></div>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div><span className="label">Size *</span>
                <div className="flex flex-wrap gap-2">
                  {p.variants.map((v) => (
                    <button type="button" key={v.id} disabled={v.stock <= 0} onClick={() => setSize(v.size)}
                      className={`h-10 min-w-11 px-2 rounded border text-sm font-semibold ${size === v.size ? "bg-[#291a10] text-white" : "bg-[#fdfaf4] border-[#291a10]/25"} disabled:cursor-not-allowed disabled:opacity-35`}>{v.size}</button>
                  ))}
                </div>
              </div>
              <div><span className="label">Color Finish</span>
                <span className="inline-flex items-center gap-2 rounded bg-[#291a10] px-3 py-2 text-sm font-semibold text-white">
                  <span className="h-3.5 w-3.5 rounded-full" style={{ background: p.colourHex }} />{p.colour}</span>
              </div>
            </div>
            <div className="mt-5"><span className="label">Quantity</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-4 rounded border border-[#291a10]/25 bg-[#fdfaf4] px-3 py-2">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} /></button>{qty}
                  <button type="button" onClick={() => setQty(Math.min(5, qty + 1))}><Plus size={14} /></button>
                </span><span className="text-xs text-[#7d6a58]">(Maximum 5 per request)</span>
              </div>
            </div>
            <h3 className="mt-7 text-[12px] font-bold tracking-[.14em]">CUSTOMER & DELIVERY INFORMATION</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div><label className="label">Full Name *</label><input name="name" required className="input" placeholder="e.g. Raiyan Mahamud" /></div>
              <div><label className="label">Phone Number *</label><input name="phone" required className="input" placeholder="01XXXXXXXXX or +8801XXXXXXXXX" />
              <p className="mt-1 text-[11px] text-[#7d6a58]">We will call this number to verify and confirm your order details.</p></div>
            </div>
            <div className="mt-4"><label className="label">Email Address (Optional)</label><input name="email" type="email" className="input" placeholder="you@example.com" /></div>
            <div className="mt-4"><label className="label">Delivery District *</label>
              <select name="district" className="input">{districts.map((d) => <option key={d}>{d}</option>)}</select></div>
            <div className="mt-4"><label className="label">Full Street Address *</label><input name="address" required className="input" placeholder="House/Holding, Road, Area, Thana/Post Code" /></div>
            <div className="mt-4"><label className="label">Notes</label><textarea name="notes" className="input" rows={2} placeholder="Anything we should know?" /></div>
            <div className="mt-4 space-y-2 text-sm">
              <label className="flex gap-2"><input type="radio" name="payment" value="Cash on Delivery" defaultChecked /> Cash on Delivery</label>
              <label className="flex gap-2"><input type="radio" name="payment" value="Confirm by phone first" /> Confirm by phone first</label>
              <label className="flex gap-2"><input type="checkbox" name="consent" required /> I agree to be contacted about this order. *</label>
            </div>
            {error && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-900">{error}</p>}
            <button disabled={busy} className="btn-dark mt-5 w-full py-3.5 text-sm uppercase disabled:opacity-50">{busy ? "Submitting..." : "Submit Request"}</button>
            <a href="https://m.me/" target="_blank" rel="noreferrer" className="btn-outline mt-2 block py-3 text-center text-sm">Order via Messenger</a>
          </form>
        )}
      </div>
    </div>
  );
}
