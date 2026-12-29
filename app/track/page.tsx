"use client";
import { useState } from "react";
import { PageHead, OrderTimeline, orderAddressLine } from "@/components/ui";
import { money, type Order } from "@/lib/types";

export default function TrackOrder() {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setOrder(null); setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: String(f.get("number") || ""), phone: String(f.get("phone") || "") }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not find your order.");
      setOrder(d.order);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    setBusy(false);
  }

  return (
    <>
      <PageHead eyebrow="Order Tracking" title="Track Your Order"
        sub="Enter your order number and the phone number you ordered with. অর্ডার নম্বর ও ফোন নম্বর দিয়ে অর্ডারের অবস্থা দেখুন।" />
      <section className="mx-auto max-w-2xl px-4 pb-16">
        <form onSubmit={submit} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Order Number *</label>
              <input name="number" required className="input uppercase" placeholder="AR-XXXXXX" /></div>
            <div><label className="label">Phone Number *</label>
              <input name="phone" required className="input" placeholder="01XXXXXXXXX" inputMode="tel" /></div>
          </div>
          {error && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-900">{error}</p>}
          <button disabled={busy} className="btn-dark mt-5 w-full py-3.5 text-sm uppercase disabled:opacity-50">
            {busy ? "Checking..." : "Track Order"}</button>
        </form>

        {order && (
          <article className="mt-6 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 fade-up">
            <div className="flex flex-wrap justify-between gap-2">
              <b className="font-serif text-xl">{order.number}</b>
              <span className="rounded-full bg-[#291a10] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#e8d5b5]">{order.status}</span>
            </div>
            <p className="mt-1 text-xs text-[#7d6a58]">{new Date(order.createdAt).toLocaleString()} · {order.payment}</p>
            <OrderTimeline status={order.status} />
            <div className="mt-5 border-t border-[#291a10]/10 pt-3">
              {order.items.map((i, idx) => (
                <p key={idx} className="mt-1 flex justify-between text-sm">
                  <span>{i.name} · Size {i.size} · {i.colour} × {i.qty}</span><span>{money(i.price * i.qty)}</span></p>
              ))}
              <p className="mt-3 flex justify-between text-sm"><span>Subtotal</span><span>{money(order.subtotal)}</span></p>
              {Boolean(order.discount) && <p className="mt-1 flex justify-between text-sm font-semibold text-[#5a6b2a]">
                <span>Promo{order.promoCode ? ` (${order.promoCode})` : ""}</span><span>−{money(order.discount || 0)}</span></p>}
              <p className="mt-1 flex justify-between text-sm"><span>Delivery</span><span>{money(order.delivery)}</span></p>
              <p className="mt-2 flex justify-between border-t border-[#291a10]/10 pt-2 font-bold">
                <span>Total (pay on delivery)</span><span>{money(order.total)}</span></p>
            </div>
            <p className="mt-4 text-sm"><b>{order.customerName}</b> · {order.phone}</p>
            <p className="text-sm text-[#7d6a58]">{orderAddressLine(order)}</p>
          </article>
        )}
      </section>
    </>
  );
}
