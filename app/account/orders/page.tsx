"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { clerkOn, useStore } from "@/components/store";
import { OrderTimeline, PageHead, orderAddressLine } from "@/components/ui";
import { money, type Order } from "@/lib/types";

export default function MyOrders() {
  const { orders: localOrders } = useStore();
  const [live, setLive] = useState<Order[] | null>(null);
  useEffect(() => {
    fetch("/api/orders").then((r) => r.json()).then((d) => { if (Array.isArray(d.orders)) setLive(d.orders); }).catch(() => {});
  }, []);
  const orders = live ? [...live, ...localOrders.filter((o) => !live.some((x) => x.number === o.number))] : localOrders;
  return (
    <>
      <PageHead eyebrow="My Account" title="My Orders"
        sub={clerkOn ? "Orders placed while signed in appear here." : "Demo mode — orders placed in this browser appear here. Connect Clerk + Supabase for account orders."} />
      <section className="mx-auto max-w-3xl px-4 pb-16">
        {orders.length === 0 && <p className="text-center text-[#7d6a58]">No orders yet. <Link href="/shop" className="underline">Browse the collection</Link></p>}
        {orders.map((o) => (
          <article key={o.id} className="mb-3 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5">
            <div className="flex flex-wrap justify-between gap-2">
              <b>{o.number}</b>
              <span className="rounded-full bg-[#291a10] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#e8d5b5]">{o.status}</span>
            </div>
            <p className="mt-1 text-xs text-[#7d6a58]">{new Date(o.createdAt).toLocaleString()} · {o.payment}</p>
            <OrderTimeline status={o.status} />
            {o.items.map((i, idx) => <p key={idx} className="mt-2 flex justify-between text-sm"><span>{i.name} · Size {i.size} × {i.qty}</span><span>{money(i.price * i.qty)}</span></p>)}
            {Boolean(o.discount) && <p className="mt-2 flex justify-between text-sm font-semibold text-[#5a6b2a]"><span>Promo{o.promoCode ? ` (${o.promoCode})` : ""}</span><span>−{money(o.discount || 0)}</span></p>}
            <p className="mt-3 flex justify-between border-t border-[#291a10]/10 pt-2 font-bold"><span>Total incl. delivery</span><span>{money(o.total)}</span></p>
            <p className="mt-2 text-sm text-[#7d6a58]">{o.customerName} · {o.phone} — {orderAddressLine(o)}</p>
          </article>
        ))}
      </section>
    </>
  );
}
