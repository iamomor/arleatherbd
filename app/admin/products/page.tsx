"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminShell, adminAction } from "@/components/admin";
import { useStore } from "@/components/store";
import { money, productImages, slugify, type Product } from "@/lib/types";
import { sizesForCategory } from "@/lib/seed";

const blank = (category: string): Product => ({
  id: "", slug: "", name: "", category, price: 0, comparePrice: null, colour: "Black", colourHex: "#1c1512",
  description: "", details: "", imageUrl: "", images: [""], featured: false, active: true,
  variants: sizesForCategory(category).map((size) => ({ id: `new-black-${size}`, size, colour: "Black", colourHex: "#1c1512", stock: 5 })),
});

export default function AdminProducts() {
  const { products, setProducts, categories } = useStore();
  const [editing, setEditing] = useState<Product | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!editing) return; setBusy(true); setMsg("");
    const variants = editing.variants.filter((v) => v.colour.trim() && String(v.size).trim());
    const images = [...new Set((editing.images || []).map((u) => u.trim()).filter(Boolean))];
    const p: Product = { ...editing, images, imageUrl: images[0] || "",
      slug: editing.slug || slugify(editing.name),
      colour: variants[0]?.colour || editing.colour,
      colourHex: variants[0]?.colourHex || editing.colourHex, variants };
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
                  set(sameFamily ? { category } : { category, variants: [...new Map(editing.variants.map((v) => [v.colour, v])).values()]
                    .flatMap((c) => preset.map((size) => ({ id: `${editing.id || "new"}-${c.colour}-${size}`, size, colour: c.colour, colourHex: c.colourHex, stock: 5 }))) });
                }} className="input">
                {categories.map((c) => <option key={c.id}>{c.name}</option>)}
              </select></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Price (৳) *</label><input required type="number" min={0} value={editing.price} onChange={(e) => set({ price: Number(e.target.value) })} className="input" /></div>
              <div><label className="label">Compare Price</label><input type="number" min={0} value={editing.comparePrice ?? ""} onChange={(e) => set({ comparePrice: e.target.value ? Number(e.target.value) : null })} className="input" /></div>
            </div>
            <div className="sm:col-span-2"><label className="label">Product Photos — add 3–4 image URLs, they slide on the listing card (first = main photo)</label>
              {(editing.images?.length ? editing.images : [""]).map((url, i, arr) => (
                <div key={i} className="mt-2 flex items-center gap-2">
                  {url.trim()
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={url} alt="" className="h-11 w-14 shrink-0 rounded object-cover border border-[#291a10]/15" />
                    : <span className="grid h-11 w-14 shrink-0 place-items-center rounded border border-dashed border-[#291a10]/25 text-[10px] text-[#7d6a58]">{i + 1}</span>}
                  <input value={url} placeholder={`https://…/photo-${i + 1}.jpg`} className="input"
                    onChange={(e) => { const images = [...arr]; images[i] = e.target.value; set({ images }); }} />
                  {i === 0 && <span className="shrink-0 rounded-full bg-[#291a10] px-2 py-0.5 text-[10px] font-bold text-[#e8d5b5]">MAIN</span>}
                  <button type="button" aria-label="Move up" disabled={i === 0} className="disabled:opacity-30"
                    onClick={() => { const images = [...arr]; [images[i - 1], images[i]] = [images[i], images[i - 1]]; set({ images }); }}><ArrowUp size={15} /></button>
                  <button type="button" aria-label="Move down" disabled={i === arr.length - 1} className="disabled:opacity-30"
                    onClick={() => { const images = [...arr]; [images[i + 1], images[i]] = [images[i], images[i + 1]]; set({ images }); }}><ArrowDown size={15} /></button>
                  <button type="button" aria-label="Remove photo" className="text-red-800"
                    onClick={() => set({ images: arr.filter((_, x) => x !== i).length ? arr.filter((_, x) => x !== i) : [""] })}><Trash2 size={15} /></button>
                </div>
              ))}
              {(editing.images?.length || 1) < 8 && (
                <button type="button" className="btn-outline mt-3 px-4 py-2 text-sm"
                  onClick={() => set({ images: [...(editing.images?.length ? editing.images : [""]), ""] })}>
                  + Add Another Photo
                </button>
              )}
              <p className="mt-1 text-[11px] text-[#7d6a58]">Upload photos to Supabase Storage (product-images bucket) or any image host, then paste each URL. Listing cards slide through them automatically.</p>
            </div>
          </div>
          <div className="mt-4"><label className="label">Description</label><textarea rows={2} value={editing.description} onChange={(e) => set({ description: e.target.value })} className="input" /></div>
          <div className="mt-4"><label className="label">Details & Care</label><textarea rows={2} value={editing.details} onChange={(e) => set({ details: e.target.value })} className="input" /></div>
          <div className="mt-4">
            <span className="label">Colours, Sizes & Stock — add each colour, then stock per size
              (shoe 39–44 · women 36–41 · belt 30–38 · bags/wallets Free Size)</span>
            {[...new Map(editing.variants.map((v) => [v.colour, v])).values()].map((c) => {
              const rows = editing.variants.map((v, i) => ({ v, i })).filter(({ v }) => v.colour === c.colour);
              const renameColour = (name: string) => set({ variants: editing.variants.map((v) => v.colour === c.colour ? { ...v, colour: name } : v) });
              const setHex = (hex: string) => set({ variants: editing.variants.map((v) => v.colour === c.colour ? { ...v, colourHex: hex } : v) });
              return (
                <div key={c.colour} className="mt-3 rounded-lg border border-[#291a10]/15 bg-[#fdfaf4] p-3">
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="min-w-44 flex-1"><label className="label">Colour Name</label>
                      <input value={c.colour} onChange={(e) => renameColour(e.target.value)} className="input" placeholder="e.g. Black / Maroon" /></div>
                    <div><label className="label">Swatch</label>
                      <input type="color" value={c.colourHex || "#1c1512"} onChange={(e) => setHex(e.target.value)}
                        className="h-[42px] w-14 rounded border border-[#291a10]/25 bg-white" /></div>
                    <span className="pb-2 text-xs font-semibold text-[#7d6a58]">
                      {rows.reduce((a, { v }) => a + v.stock, 0)} in stock
                    </span>
                    <button type="button" className="btn-outline mb-0.5 px-3 py-2 text-[12px] text-red-800"
                      onClick={() => set({ variants: editing.variants.filter((v) => v.colour !== c.colour) })}>
                      Remove Colour
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {rows.map(({ v, i }) => (
                      <div key={v.id} className="rounded border border-[#291a10]/15 bg-white/70 p-2">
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
                    onClick={() => set({ variants: [...editing.variants, { id: `v-${Date.now()}`, size: "Free Size", colour: c.colour, colourHex: c.colourHex, stock: 5 }] })}>
                    + Add Size for {c.colour}
                  </button>
                </div>
              );
            })}
            <button type="button" className="btn-dark mt-4 px-5 py-2.5 text-[12px] uppercase"
              onClick={() => {
                const name = `Colour ${new Set(editing.variants.map((v) => v.colour)).size + 1}`;
                set({ variants: [...editing.variants,
                  ...sizesForCategory(editing.category).map((size) => ({ id: `v-${Date.now()}-${size}`, size, colour: name, colourHex: "#6b4423", stock: 5 }))] });
              }}>
              + Add Another Colour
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
              <td className="p-3"><b className="font-serif">{p.name}</b><span className="block text-xs text-[#7d6a58]">{[...new Set(p.variants.map((v) => v.colour))].join(" / ")} · /{p.slug}</span></td>
              <td>{p.category}</td><td>{money(p.price)}</td>
              <td>{p.variants.reduce((a, v) => a + v.stock, 0)}</td>
              <td>{p.active ? "Active" : "Hidden"}{p.featured ? " · Featured" : ""}</td>
              <td className="p-3"><span className="flex justify-end gap-3">
                <button onClick={() => setEditing({ ...structuredClone(p), images: productImages(p).length ? productImages(p) : [""] })} aria-label="Edit"><Pencil size={16} /></button>
                <button onClick={() => remove(p)} aria-label="Delete" className="text-red-800"><Trash2 size={16} /></button>
              </span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </AdminShell>
  );
}
