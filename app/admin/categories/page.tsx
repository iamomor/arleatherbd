"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AdminShell, adminAction } from "@/components/admin";
import { useStore } from "@/components/store";
import { slugify, type Category } from "@/lib/types";

export default function AdminCategories() {
  const { categories, setCategories, products } = useStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [msg, setMsg] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!editing) return;
    const c = { ...editing, slug: editing.slug || slugify(editing.name) };
    try {
      await adminAction({ action: "saveCategory", category: c });
      setCategories(c.id ? categories.map((x) => (x.id === c.id ? c : x)) : [...categories, { ...c, id: `cat-${c.slug}` }]);
      setEditing(null); setMsg("Category saved.");
    } catch (err) { setMsg(err instanceof Error ? err.message : "Save failed"); }
  }
  async function remove(c: Category) {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    try { await adminAction({ action: "deleteCategory", id: c.id }); setCategories(categories.filter((x) => x.id !== c.id)); }
    catch (err) { setMsg(err instanceof Error ? err.message : "Delete failed"); }
  }
  return (
    <AdminShell>
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Categories</h1>
        <button onClick={() => setEditing({ id: "", name: "", slug: "", description: "Genuine leather selection", group: "" })} className="btn-dark flex items-center gap-2 px-4 py-2.5 text-[12px] uppercase"><Plus size={15} /> Add Category</button>
      </div>
      {msg && <p className="mt-3 rounded bg-[#f8ecd4] px-3 py-2 text-sm">{msg}</p>}
      {editing && (
        <form onSubmit={save} className="mt-5 grid gap-4 rounded-lg border border-[#b08a4f]/40 bg-[#f8f3ea] p-5 sm:grid-cols-2">
          <div><label className="label">Name *</label><input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: slugify(e.target.value) })} className="input" /></div>
          <div><label className="label">Slug</label><input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} className="input" /></div>
          <div><label className="label">Description</label><input value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="input" /></div>
          <div><label className="label">Group (e.g. Men&apos;s Shoes)</label><input value={editing.group || ""} onChange={(e) => setEditing({ ...editing, group: e.target.value })} placeholder="Defaults to category name" className="input" /></div>
          <div className="flex gap-3 sm:col-span-2">
            <button className="btn-dark px-6 py-3 text-sm uppercase">Save Category</button>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline px-6 py-3 text-sm">Cancel</button>
          </div>
        </form>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {categories.map((c) => (
          <article key={c.id} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5">
            <div className="flex items-start justify-between">
              <div><h2 className="font-serif text-xl">{c.name}</h2>
              <p className="text-xs text-[#7d6a58]">/{c.slug} · Group: {c.group || c.name} · {products.filter((p) => p.category === c.name).length} products</p>
              <p className="mt-1 text-sm">{c.description}</p></div>
              <span className="flex gap-3">
                <button onClick={() => setEditing({ ...c })} aria-label="Edit"><Pencil size={16} /></button>
                <button onClick={() => remove(c)} aria-label="Delete" className="text-red-800"><Trash2 size={16} /></button>
              </span>
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
