"use client";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin";
import { useStore } from "@/components/store";
import { money, type Order } from "@/lib/types";

export default function AdminCustomers() {
  const { orders: local } = useStore();
  const [live, setLive] = useState<Order[] | null>(null);
  useEffect(() => { fetch("/api/orders").then((r) => r.json()).then((d) => { if (Array.isArray(d.orders)) setLive(d.orders); }).catch(() => {}); }, []);
  const orders = live ? [...live, ...local.filter((o) => !live.some((x) => x.number === o.number))] : local;
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email: string; district: string; orders: number; spent: number }>();
    for (const o of orders) {
      const cur = map.get(o.phone) || { name: o.customerName, phone: o.phone, email: o.email || "", district: o.district, orders: 0, spent: 0 };
      cur.orders += 1; if (o.status !== "cancelled") cur.spent += o.total;
      map.set(o.phone, cur);
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [orders]);
  return (
    <AdminShell>
      <h1 className="font-serif text-3xl">Customers</h1>
      <p className="mt-1 text-sm text-[#7d6a58]">Derived from orders (guest + signed-in). Clerk account users also appear in the Clerk dashboard.</p>
      {customers.length === 0 && <p className="mt-6 text-sm text-[#7d6a58]">No customers yet.</p>}
      <div className="mt-5 overflow-x-auto rounded-lg border border-[#291a10]/10 bg-[#f8f3ea]">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead><tr className="border-b border-[#291a10]/10 text-[11px] uppercase tracking-wider text-[#7d6a58]">
            <th className="p-3">Customer</th><th>Phone</th><th>District</th><th>Orders</th><th className="p-3">Total Spent</th></tr></thead>
          <tbody>{customers.map((c) => (
            <tr key={c.phone} className="border-b border-[#291a10]/5">
              <td className="p-3"><b>{c.name}</b>{c.email && <span className="block text-xs text-[#7d6a58]">{c.email}</span>}</td>
              <td><a href={`tel:${c.phone}`} className="underline">{c.phone}</a></td>
              <td>{c.district}</td><td>{c.orders}</td><td className="p-3">{money(c.spent)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </AdminShell>
  );
}
