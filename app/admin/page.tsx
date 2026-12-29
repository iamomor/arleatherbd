"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin";
import { useStore } from "@/components/store";
import { money, type Order } from "@/lib/types";

export default function AdminDashboard() {
  const { products, orders: local, categories } = useStore();
  const [live, setLive] = useState<Order[] | null>(null);
  useEffect(() => { fetch("/api/orders").then((r) => r.json()).then((d) => { if (Array.isArray(d.orders)) setLive(d.orders); }).catch(() => {}); }, []);
  const orders = live ? [...live, ...local.filter((o) => !live.some((x) => x.number === o.number))] : local;
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((a, o) => a + o.total, 0);
  const stats = [
    ["Products", String(products.filter((p) => p.active).length)],
    ["Categories", String(categories.length)],
    ["Orders", String(orders.length)],
    ["Revenue (COD)", money(revenue)],
    ["Pending Orders", String(orders.filter((o) => o.status === "pending").length)],
    ["Low Stock Sizes", String(products.flatMap((p) => p.variants).filter((v) => v.stock > 0 && v.stock <= 2).length)],
  ];
  return (
    <AdminShell>
      <h1 className="font-serif text-3xl">Dashboard</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5">
            <p className="eyebrow">{k}</p><p className="font-serif mt-2 text-3xl">{v}</p>
          </div>
        ))}
      </div>
      <h2 className="font-serif mt-8 text-2xl">Recent Orders</h2>
      {orders.length === 0 && <p className="mt-3 text-sm text-[#7d6a58]">No orders yet. Orders from Request Order and Checkout appear here.</p>}
      {orders.slice(0, 5).map((o) => (
        <Link key={o.id} href="/admin/orders" className="mt-3 flex flex-wrap justify-between gap-2 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-4 text-sm">
          <span><b>{o.number}</b> · {o.customerName} · {o.phone}</span>
          <span>{money(o.total)} · <b className="uppercase">{o.status}</b></span>
        </Link>
      ))}
    </AdminShell>
  );
}
