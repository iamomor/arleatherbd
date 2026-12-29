"use client";
import { useEffect, useState } from "react";
import { AdminShell, adminAction } from "@/components/admin";
import { useStore } from "@/components/store";
import { money, type Order } from "@/lib/types";
import { orderAddressLine } from "@/components/ui";

const statuses: Order["status"][] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function AdminOrders() {
  const { orders: local, setOrders } = useStore();
  const [live, setLive] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState("all");
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/orders").then((r) => r.json()).then((d) => { if (Array.isArray(d.orders)) setLive(d.orders); }).catch(() => {}); }, []);
  const orders = live ? [...live, ...local.filter((o) => !live.some((x) => x.number === o.number))] : local;
  const shown = orders.filter((o) => filter === "all" || o.status === filter);
  async function setStatus(o: Order, status: Order["status"]) {
    try {
      await adminAction({ action: "orderStatus", id: o.id, status });
      const upd = (list: Order[]) => list.map((x) => (x.id === o.id ? { ...x, status } : x));
      if (live) setLive(upd(live)); setOrders(upd(local));
    } catch (err) { setMsg(err instanceof Error ? err.message : "Update failed"); }
  }
  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl">Orders</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input w-auto">
          <option value="all">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {msg && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-900">{msg}</p>}
      {shown.length === 0 && <p className="mt-6 text-sm text-[#7d6a58]">No orders in this view.</p>}
      {shown.map((o) => (
        <article key={o.id} className="mt-4 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><b>{o.number}</b> <span className="text-xs text-[#7d6a58]">· {new Date(o.createdAt).toLocaleString()} · {o.source} · {o.payment}</span>
              <p className="mt-1 text-sm">{o.customerName} · <a href={`tel:${o.phone}`} className="underline">{o.phone}</a>
                {o.altPhone && <> / alt <a href={`tel:${o.altPhone}`} className="underline">{o.altPhone}</a></>}
                {o.email ? ` · ${o.email}` : ""}</p>
              <p className="text-sm text-[#7d6a58]">{orderAddressLine(o)}{o.notes ? ` — ${o.notes}` : ""}</p>
            </div>
            <select value={o.status} onChange={(e) => setStatus(o, e.target.value as Order["status"])} className="input w-auto font-bold uppercase">
              {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          {o.items.map((i, idx) => <p key={idx} className="mt-2 flex justify-between text-sm"><span>{i.name} · Size {i.size} · {i.colour} × {i.qty}</span><span>{money(i.price * i.qty)}</span></p>)}
          <p className="mt-3 flex justify-between border-t border-[#291a10]/10 pt-2 text-sm">
            <span>Subtotal {money(o.subtotal)}{Boolean(o.discount) && <> − Promo{o.promoCode ? ` ${o.promoCode}` : ""} {money(o.discount || 0)}</>} + Delivery {money(o.delivery)}</span><b>Total {money(o.total)}</b>
          </p>
        </article>
      ))}
    </AdminShell>
  );
}
