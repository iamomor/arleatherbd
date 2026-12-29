"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead } from "@/components/ui";
import { districts } from "@/lib/seed";
import { money, type Order } from "@/lib/types";

export default function Checkout() {
  const { cart, products, settings, clearCart, orders, setOrders, addNotification } = useStore();
  const [district, setDistrict] = useState("Dhaka");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lines = cart.map((c) => ({ c, p: products.find((x) => x.id === c.productId) })).filter((x) => x.p);
  const subtotal = lines.reduce((a, x) => a + x.p!.price * x.c.qty, 0);
  const delivery = district === "Dhaka" ? settings.deliveryInside : settings.deliveryOutside;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const payload = {
      customerName: String(f.get("name") || ""), phone: String(f.get("phone") || ""),
      email: String(f.get("email") || ""), district, address: String(f.get("address") || ""),
      notes: String(f.get("notes") || ""), payment: String(f.get("payment") || "Cash on Delivery"),
      consent: f.get("consent") === "on", source: "checkout" as const,
      items: lines.map(({ c, p }) => ({ productId: p!.id, name: p!.name, size: c.size, colour: c.colour, qty: c.qty, price: p!.price })),
    };
    try {
      const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not place order.");
      const order: Order = { id: d.id, number: d.number, ...payload, email: payload.email || undefined, notes: payload.notes || undefined,
        subtotal, delivery, total: subtotal + delivery, status: "pending", createdAt: new Date().toISOString() };
      setOrders([order, ...orders]); if (d.notification) addNotification(d.notification); clearCart(); setDone(d.number);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    setBusy(false);
  }

  if (done) return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center">
      <CheckCircle2 className="mx-auto text-[#7a5a2e]" size={56} />
      <h1 className="font-serif mt-4 text-4xl">Order placed</h1>
      <p className="mt-3 text-[#7d6a58]">Order number <b className="text-[#291a10]">{done}</b>. We will call to confirm, then dispatch. Pay cash when your order arrives.</p>
      <Link href="/shop" className="btn-dark mt-8 inline-block px-8 py-3 text-sm uppercase">Continue Shopping</Link>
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
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className="label">Full Name *</label><input name="name" required className="input" /></div>
            <div><label className="label">Phone Number *</label><input name="phone" required className="input" placeholder="01XXXXXXXXX" /></div>
          </div>
          <div className="mt-4"><label className="label">Email (Optional)</label><input name="email" type="email" className="input" /></div>
          <div className="mt-4"><label className="label">Delivery District *</label>
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input">{districts.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div className="mt-4"><label className="label">Full Street Address *</label><input name="address" required className="input" placeholder="House/Holding, Road, Area, Thana/Post Code" /></div>
          <div className="mt-4"><label className="label">Notes</label><textarea name="notes" rows={2} className="input" /></div>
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
          <div className="mt-4 border-t border-[#291a10]/10 pt-3 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></p>
            <p className="mt-1 flex justify-between"><span>Delivery ({district})</span><span>{money(delivery)}</span></p>
            <p className="mt-2 flex justify-between text-base font-bold"><span>Total (COD)</span><span>{money(subtotal + delivery)}</span></p>
          </div>
          <button disabled={busy} className="btn-dark mt-5 w-full py-3.5 text-sm uppercase disabled:opacity-50">{busy ? "Placing..." : "Place Order"}</button>
        </aside>
      </form>
    </>
  );
}
