"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/components/store";
import { DeliveryFields, PageHead } from "@/components/ui";
import { money, type Order } from "@/lib/types";

export default function Checkout() {
  const { cart, products, settings, clearCart, orders, setOrders, addNotification } = useStore();
  const [district, setDistrict] = useState("Dhaka");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState("");
  const lines = cart.map((c) => ({ c, p: products.find((x) => x.id === c.productId) })).filter((x) => x.p);
  const subtotal = lines.reduce((a, x) => a + x.p!.price * x.c.qty, 0);
  const delivery = district === "Dhaka" ? settings.deliveryInside : settings.deliveryOutside;
  const discount = promo?.discount || 0;

  async function applyPromo() {
    setPromoMsg("");
    const code = promoInput.trim().toUpperCase();
    if (!code) { setPromoMsg("Enter a promo code."); return; }
    try {
      const r = await fetch("/api/promo", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal, items: lines.map(({ c, p }) => ({ productId: p!.id, qty: c.qty })) }) });
      const d = await r.json();
      if (!r.ok) { setPromo(null); throw new Error(d.error || "Promo code not valid."); }
      setPromo({ code: d.code, discount: d.discount });
      setPromoMsg(`Promo applied — you save ${money(d.discount)}.`);
    } catch (err) { setPromoMsg(err instanceof Error ? err.message : "Promo code not valid."); }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const payload = {
      customerName: String(f.get("name") || ""), phone: String(f.get("phone") || ""),
      altPhone: String(f.get("altPhone") || ""),
      email: String(f.get("email") || ""), division: String(f.get("division") || ""),
      district, area: String(f.get("area") || ""), address: String(f.get("address") || ""),
      postcode: String(f.get("postcode") || ""),
      notes: String(f.get("notes") || ""), promoCode: promo?.code || "",
      payment: String(f.get("payment") || "Cash on Delivery"),
      consent: f.get("consent") === "on", source: "checkout" as const,
      items: lines.map(({ c, p }) => ({ productId: p!.id, name: p!.name, size: c.size, colour: c.colour, qty: c.qty, price: p!.price })),
    };
    try {
      const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not place order.");
      const order: Order = { id: d.id, number: d.number, ...payload, email: payload.email || undefined,
        altPhone: payload.altPhone || undefined, division: payload.division || undefined,
        area: payload.area || undefined, postcode: payload.postcode || undefined,
        notes: payload.notes || undefined, promoCode: d.promoCode || promo?.code,
        subtotal: d.subtotal ?? subtotal, discount: d.discount ?? discount,
        delivery: d.delivery ?? delivery, total: d.total ?? subtotal - discount + delivery,
        status: "pending", createdAt: new Date().toISOString() };
      setOrders([order, ...orders]); if (d.notification) addNotification(d.notification); clearCart(); setDone(d.number);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    setBusy(false);
  }

  if (done) return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center">
      <CheckCircle2 className="mx-auto text-[#7a5a2e]" size={56} />
      <h1 className="font-serif mt-4 text-4xl">Order placed</h1>
      <p className="mt-3 text-[#7d6a58]">Order number <b className="text-[#291a10]">{done}</b>. We will call to confirm, then dispatch. Pay cash when your order arrives.</p>
      <p className="mt-2 text-sm text-[#7d6a58]">Track it anytime with your order number + phone.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/track" className="btn-dark px-8 py-3 text-sm uppercase">Track Order</Link>
        <Link href="/shop" className="btn-outline px-8 py-3 text-sm uppercase">Continue Shopping</Link>
      </div>
    </section>
  );
  if (lines.length === 0) return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="font-serif text-3xl">Your cart is empty</h1>
      <Link href="/shop" className="btn-dark mt-6 inline-block px-8 py-3 text-sm uppercase">Shop Collection</Link>
    </section>
  );
  return (
    <>
      <PageHead eyebrow="Cash on Delivery" title="Checkout" sub="Guest checkout — no account needed. We call to confirm before dispatch." />
      <form onSubmit={submit} className="mx-auto grid max-w-[1000px] gap-6 px-4 pb-16 lg:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6">
          <h2 className="font-serif text-xl">Customer & Delivery Information</h2>
          <DeliveryFields district={district} setDistrict={setDistrict} />
          <div className="mt-4 space-y-2 text-sm">
            <label className="flex gap-2"><input type="radio" name="payment" value="Cash on Delivery" defaultChecked /> Cash on Delivery</label>
            <label className="flex gap-2"><input type="radio" name="payment" value="Confirm by phone first" /> Confirm by phone first</label>
            <label className="flex gap-2"><input type="checkbox" name="consent" required /> I agree to be contacted about this order. *</label>
          </div>
          {error && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-900">{error}</p>}
        </div>
        <aside className="h-fit rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6">
          <h2 className="font-serif text-xl">Order Summary</h2>
          {lines.map(({ c, p }, i) => (
            <p key={i} className="mt-3 flex justify-between text-sm"><span>{p!.name} · {c.size} × {c.qty}</span><b>{money(p!.price * c.qty)}</b></p>
          ))}
          <div className="mt-4 border-t border-[#291a10]/10 pt-3">
            <label className="label">Promo Code</label>
            <div className="flex gap-2">
              <input value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="e.g. WELCOME10" className="input flex-1 uppercase" />
              <button type="button" onClick={applyPromo} className="btn-dark px-4 text-[12px] uppercase">Apply</button>
            </div>
            {promoMsg && <p className={`mt-1.5 text-xs ${promo ? "font-semibold text-[#5a6b2a]" : "text-red-800"}`}>{promoMsg}</p>}
            {promo && <button type="button" onClick={() => { setPromo(null); setPromoInput(""); setPromoMsg(""); }} className="mt-1 text-xs underline">Remove {promo.code}</button>}
          </div>
          <div className="mt-4 border-t border-[#291a10]/10 pt-3 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></p>
            {discount > 0 && <p className="mt-1 flex justify-between font-semibold text-[#5a6b2a]"><span>Promo ({promo?.code})</span><span>−{money(discount)}</span></p>}
            <p className="mt-1 flex justify-between"><span>Delivery ({district})</span><span>{money(delivery)}</span></p>
            <p className="mt-2 flex justify-between text-base font-bold"><span>Total (COD)</span><span>{money(subtotal - discount + delivery)}</span></p>
          </div>
          <button disabled={busy} className="btn-dark mt-5 w-full py-3.5 text-sm uppercase disabled:opacity-50">{busy ? "Placing..." : "Place Order"}</button>
        </aside>
      </form>
    </>
  );
}
