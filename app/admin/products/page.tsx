"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AdminShell, adminAction } from "@/components/admin";
import { useStore } from "@/components/store";
import { money, slugify, type Product } from "@/lib/types";
import { sizesForCategory } from "@/lib/seed";

const blank = (category: string): Product => ({
  id: "", slug: "", name: "", category, price: 0, comparePrice: null, colour: "Black", colourHex: "#1c1512",
  description: "", details: "", imageUrl: "", featured: false, active: true,
  variants: sizesForCategory(category).map((size) => ({ id: `new-${size}`, size, colour: "Black", stock: 5 })),
});

export default function AdminProducts() {
  const { products, setProducts, categories } = useStore();
  const [editing, setEditing] = useState<Product | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!editing) return; setBusy(true); setMsg("");
    const p: Product = { ...editing, slug: editing.slug || slugify(editing.name),
      variants: editing.variants.map((v) => ({ ...v, colour: editing.colour })) };
    try {
      const d = await adminAction({ action: "saveProduct", product: p });
      const saved = { ...p, id: d.id || p.id || slugify(p.name) };
      setProducts(p.id ? products.map((x) => (x.id === p.id ? saved : x)) : [saved, ...products]);
      setEditing(null); setMsg(d.demo ? "Saved in demo mode (this browser)." : "Saved to Supabase.");
    } catch (err) { setMsg(err instanceof Error ? err.message : "Save failed"); }
    setBusy(false);
  }
  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try { await adminAction({ action: "deleteProduct", id: p.id }); setProducts(products.filter((x) => x.id !== p.id)); }
    catch (err) { setMsg(err instanceof Error ? err.message : "Delete failed"); }
  }
  const set = (patch: Partial<Product>) => editing && setEditing({ ...editing, ...patch });

  return (
    <AdminShell>
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Products</h1>
        <button onClick={() => setEditing(blank(categories[0]?.name || "Formal"))} className="btn-dark flex items-center gap-2 px-4 py-2.5 text-[12px] uppercase"><Plus size={15} /> Add Product</button>
      </div>
      {msg && <p className="mt-3 rounded bg-[#f8ecd4] px-3 py-2 text-sm">{msg}</p>}

      {editing && (
        <form onSubmit={save} className="mt-5 rounded-lg border border-[#b08a4f]/40 bg-[#f8f3ea] p-5">
          <h2 className="font-serif text-xl">{editing.id ? "Edit" : "New"} Product</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className="label">Name *</label><input required value={editing.name} onChange={(e) => set({ name: e.target.value, slug: slugify(e.target.value) })} className="input" /></div>
            <div><label className="label">Slug</label><input value={editing.slug} onChange={(e) => set({ slug: e.target.value })} className="input" /></div>
            <div><label className="label">Category</label>
              <select value={editing.category} onChange={(e) => {
                  const category = e.target.value;
                  const preset = sizesForCategory(category);
                  const current = editing.variants.map((v) => String(v.size));
                  const sameFamily = preset.length === current.length && preset.every((x) => current.includes(x));
                  set(sameFamily ? { category } : { category, variants: preset.map((size) => ({ id: `${editing.id || "new"}-${size}`, size, colour: editing.colour, stock: 5 })) });
                }} className="input">
                {categories.map((c) => <option key={c.id}>{c.name}</option>)}
              </select></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Price (৳) *</label><input required type="number" min={0} value={editing.price} onChange={(e) => set({ price: Number(e.target.value) })} className="input" /></div>
              <div><label className="label">Compare Price</label><input type="number" min={0} value={editing.comparePrice ?? ""} onChange={(e) => set({ comparePrice: e.target.value ? Number(e.target.value) : null })} className="input" /></div>
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <div><label className="label">Colour</label><input value={editing.colour} onChange={(e) => set({ colour: e.target.value })} className="input" /></div>
              <div><label className="label">Dot</label><input type="color" value={editing.colourHex} onChange={(e) => set({ colourHex: e.target.value })} className="h-[42px] w-14 rounded border border-[#291a10]/25 bg-white" /></div>
            </div>
            <div><label className="label">Image URL (or upload to Supabase Storage, paste URL)</label>
              <input value={editing.imageUrl || ""} onChange={(e) => set({ imageUrl: e.target.value })} placeholder="https://…/product-images/shoe.jpg" className="input" /></div>
          </div>
          <div className="mt-4"><label className="label">Description</label><textarea rows={2} value={editing.description} onChange={(e) => set({ description: e.target.value })} className="input" /></div>
          <div className="mt-4"><label className="label">Details & Care</label><textarea rows={2} value={editing.details} onChange={(e) => set({ details: e.target.value })} className="input" /></div>
          <div className="mt-4"><span className="label">Sizes & Stock (shoe 39–44 · women 36–41 · belt 30–38 · bags/wallets Free Size)</span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {editing.variants.map((v, i) => (
                <div key={v.id} className="rounded border border-[#291a10]/15 bg-[#fdfaf4] p-2">
                  <div className="flex items-center gap-1">
                    <input value={v.size} aria-label="Size label" className="input !px-2 !py-1.5 text-center text-sm font-bold"
                      onChange={(e) => { const variants = [...editing.variants]; variants[i] = { ...v, size: e.target.value }; set({ variants }); }} />
                    <button type="button" aria-label="Remove size" className="text-red-800"
                      onClick={() => set({ variants: editing.variants.filter((_, x) => x !== i) })}><Trash2 size={14} /></button>
                  </div>
                  <label className="mt-1 block text-center text-[11px] font-bold text-[#7d6a58]">STOCK
                    <input type="number" min={0} value={v.stock} className="input mt-0.5 text-center"
                      onChange={(e) => { const variants = [...editing.variants]; variants[i] = { ...v, stock: Number(e.target.value) }; set({ variants }); }} />
                  </label>
                </div>
              ))}
            </div>
            <button type="button" className="btn-outline mt-3 px-4 py-2 text-sm"
              onClick={() => set({ variants: [...editing.variants, { id: `v-${Date.now()}`, size: "Free Size", colour: editing.colour, stock: 5 }] })}>
              + Add Size
            </button>
          </div>
          <div className="mt-4 flex gap-6 text-sm">
            <label className="flex gap-2"><input type="checkbox" checked={editing.featured} onChange={(e) => set({ featured: e.target.checked })} /> Featured on home</label>
            <label className="flex gap-2"><input type="checkbox" checked={editing.active} onChange={(e) => set({ active: e.target.checked })} /> Active (visible in shop)</label>
          </div>
          <div className="mt-5 flex gap-3">
            <button disabled={busy} className="btn-dark px-6 py-3 text-sm uppercase disabled:opacity-50">{busy ? "Saving…" : "Save Product"}</button>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline px-6 py-3 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="mt-5 overflow-x-auto rounded-lg border border-[#291a10]/10 bg-[#f8f3ea]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="border-b border-[#291a10]/10 text-[11px] uppercase tracking-wider text-[#7d6a58]">
            <th className="p-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id} className="border-b border-[#291a10]/5">
              <td className="p-3"><b className="font-serif">{p.name}</b><span className="block text-xs text-[#7d6a58]">{p.colour} · /{p.slug}</span></td>
              <td>{p.category}</td><td>{money(p.price)}</td>
              <td>{p.variants.reduce((a, v) => a + v.stock, 0)}</td>
              <td>{p.active ? "Active" : "Hidden"}{p.featured ? " · Featured" : ""}</td>
              <td className="p-3"><span className="flex justify-end gap-3">
                <button onClick={() => setEditing(structuredClone(p))} aria-label="Edit"><Pencil size={16} /></button>
                <button onClick={() => remove(p)} aria-label="Delete" className="text-red-800"><Trash2 size={16} /></button>
              </span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </AdminShell>
  );
}
