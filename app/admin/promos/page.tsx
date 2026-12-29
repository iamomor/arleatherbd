"use client";
import { useEffect, useState } from "react";
import { AdminShell, adminAction } from "@/components/admin";
import { money, type PromoCode } from "@/lib/types";

const empty = { code: "", type: "percent" as "percent" | "fixed", value: 10, minOrder: 0,
  maxDiscount: "", active: true, expiresAt: "", usageLimit: "" };

export default function AdminPromos() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [form, setForm] = useState({ ...empty });
  const [editId, setEditId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const load = () => fetch("/api/admin").then((r) => r.json())
    .then((d) => { if (Array.isArray(d.promos)) setPromos(d.promos); }).catch(() => {});
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    try {
      await adminAction({ action: "savePromo", promo: {
        id: editId || undefined, code: form.code, type: form.type, value: Number(form.value),
        minOrder: Number(form.minOrder) || 0,
        maxDiscount: form.maxDiscount === "" ? null : Number(form.maxDiscount),
        active: form.active, expiresAt: form.expiresAt || null,
        usageLimit: form.usageLimit === "" ? null : Number(form.usageLimit),
      } });
      setForm({ ...empty }); setEditId(null); setMsg("Promo saved."); load();
    } catch (err) { setMsg(err instanceof Error ? err.message : "Save failed"); }
  }
  function edit(p: PromoCode) {
    setEditId(p.id);
    setForm({ code: p.code, type: p.type, value: p.value, minOrder: p.minOrder,
      maxDiscount: p.maxDiscount == null ? "" : String(p.maxDiscount), active: p.active,
      expiresAt: p.expiresAt ? p.expiresAt.slice(0, 10) : "",
      usageLimit: p.usageLimit == null ? "" : String(p.usageLimit) });
  }
  async function remove(p: PromoCode) {
    if (!confirm(`Delete promo ${p.code}?`)) return;
    try { await adminAction({ action: "deletePromo", id: p.id }); load(); }
    catch (err) { setMsg(err instanceof Error ? err.message : "Delete failed"); }
  }

  return (
    <AdminShell>
      <h1 className="font-serif text-3xl">Promo Codes</h1>
      <p className="mt-1 text-sm text-[#7d6a58]">Customers enter the code at checkout. Discount is validated on the server at order placement.</p>
      {msg && <p className="mt-3 rounded bg-[#f8ecd4] px-3 py-2 text-sm">{msg}</p>}

      <form onSubmit={save} className="mt-5 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5">
        <h2 className="font-serif text-xl">{editId ? "Edit Promo" : "Create Promo"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label className="label">Code *</label>
            <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input uppercase" placeholder="EID20" /></div>
          <div><label className="label">Discount Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "percent" | "fixed" })} className="input">
              <option value="percent">Percent (%)</option><option value="fixed">Fixed (৳)</option>
            </select></div>
          <div><label className="label">{form.type === "percent" ? "Percent Off *" : "Amount Off (৳) *"}</label>
            <input required type="number" min={1} max={form.type === "percent" ? 100 : undefined} value={form.value}
              onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} className="input" /></div>
          <div><label className="label">Minimum Order (৳)</label>
            <input type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} className="input" /></div>
          <div><label className="label">Max Discount (৳, optional)</label>
            <input type="number" min={0} value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className="input" placeholder="No cap" /></div>
          <div><label className="label">Usage Limit (optional)</label>
            <input type="number" min={1} value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="input" placeholder="Unlimited" /></div>
          <div><label className="label">Expiry Date (optional)</label>
            <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="input" /></div>
          <label className="flex items-end gap-2 pb-2 text-sm font-semibold">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>
        </div>
        <div className="mt-4 flex gap-2">
          <button className="btn-dark px-6 py-3 text-[12px] uppercase">{editId ? "Save Changes" : "Create Promo"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm({ ...empty }); }} className="btn-outline px-6 py-3 text-[12px] uppercase">Cancel</button>}
        </div>
      </form>

      <div className="mt-5 space-y-3">
        {promos.length === 0 && <p className="text-sm text-[#7d6a58]">No promo codes yet.</p>}
        {promos.map((p) => (
          <article key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-4">
            <div>
              <b className="font-serif text-lg tracking-wide">{p.code}</b>
              <span className={`ml-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${p.active ? "bg-[#5a6b2a] text-white" : "bg-[#291a10]/20 text-[#7d6a58]"}`}>{p.active ? "Active" : "Off"}</span>
              <p className="mt-1 text-sm text-[#7d6a58]">
                {p.type === "percent" ? `${p.value}% off` : `${money(p.value)} off`}
                {p.minOrder > 0 && ` · min order ${money(p.minOrder)}`}
                {p.maxDiscount != null && ` · max ${money(p.maxDiscount)}`}
                {` · used ${p.usedCount}${p.usageLimit != null ? ` / ${p.usageLimit}` : ""}`}
                {p.expiresAt && ` · expires ${new Date(p.expiresAt).toLocaleDateString()}`}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => edit(p)} className="btn-outline px-4 py-2 text-[12px] uppercase">Edit</button>
              <button onClick={() => remove(p)} className="px-4 py-2 text-[12px] font-bold uppercase text-red-800 underline">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
