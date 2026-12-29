"use client";
import { use, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { useStore } from "@/components/store";
import { ProductCard, ProductImage } from "@/components/ui";
import { discountPercent, money, totalStock } from "@/lib/types";

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { products, addToCart, setCartOpen, setRequestProduct, settings } = useStore();
  const p = products.find((x) => x.slug === slug && x.active);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  if (!p) return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="font-serif text-3xl">Product not found</h1><Link href="/shop" className="btn-dark mt-6 inline-block px-6 py-3 text-sm">Back to Shop</Link></div>;
  const related = products.filter((x) => x.active && x.id !== p.id && x.category === p.category).slice(0, 4);
  const chosen = p.variants.find((v) => v.size === size);
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-12">
      <p className="text-xs text-[#7d6a58]"><Link href="/shop">Shop</Link> / {p.category} / {p.name}</p>
      <div className="mt-5 grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-[#291a10]/10 shadow-sm"><ProductImage p={p} tall /></div>
        <div>
          <p className="eyebrow">{p.category} · Demo Data</p>
          <h1 className="font-serif mt-2 text-4xl">{p.name}</h1>
          <p className="mt-3 flex items-center gap-2 text-sm"><span className="h-4 w-4 rounded-full border border-black/20" style={{ background: p.colourHex }} />{p.colour} finish</p>
          <p className="font-serif mt-4 text-3xl">{money(p.price)} {p.comparePrice && discountPercent(p) > 0 ? <><span className="text-lg text-[#7d6a58] line-through">{money(p.comparePrice)}</span> <span className="rounded-full bg-[#8a3b1d] px-2.5 py-1 align-middle font-sans text-xs font-bold text-white">-{discountPercent(p)}%</span></> : null}</p>
          <p className="mt-1 text-sm font-semibold">{totalStock(p) > 0 ? <span className="text-[#5d6b35]">In stock</span> : <span className="text-[#8a3b1d]">Out of stock — call {settings.phone} to pre-order</span>}</p>
          <p className="mt-4 leading-relaxed text-[#5d4a36]">{p.description}</p>
          <div className="mt-6"><span className="label">Size *</span>
            <div className="flex flex-wrap gap-2">
              {p.variants.map((v) => (
                <button key={v.id} disabled={v.stock <= 0} onClick={() => setSize(v.size)}
                  className={`h-11 min-w-12 px-2 rounded border font-semibold ${size === v.size ? "bg-[#291a10] text-white" : "border-[#291a10]/25 bg-[#fdfaf4]"} disabled:opacity-35 disabled:cursor-not-allowed`}>{v.size}</button>
              ))}
            </div>
            {chosen && <p className="mt-2 text-xs text-[#7d6a58]">{chosen.stock} in stock for size {chosen.size}. <Link href="/size-guide" className="underline">Size guide</Link></p>}
          </div>
          <div className="mt-5 flex items-center gap-3"><span className="label !mb-0">Qty</span>
            <span className="flex items-center gap-4 rounded border border-[#291a10]/25 bg-[#fdfaf4] px-3 py-2">
              <button onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} /></button>{qty}
              <button onClick={() => setQty(Math.min(5, qty + 1))}><Plus size={14} /></button>
            </span>
          </div>
          {msg && <p className="mt-3 text-sm font-semibold text-[#7a5a2e]">{msg}</p>}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button className="btn-outline py-3.5 text-sm font-bold uppercase" onClick={() => {
              if (!size) { setMsg("Please choose a size first."); return; }
              addToCart({ productId: p.id, size, colour: p.colour, qty }); setCartOpen(true);
            }}>Add to Cart</button>
            <button className="btn-dark py-3.5 text-sm uppercase" onClick={() => setRequestProduct(p)}>Request Order</button>
          </div>
          <div className="mt-6 space-y-2 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-4 text-sm">
            <p className="flex gap-2"><Truck size={16} className="text-[#a97c46]" /> Cash on Delivery · {money(settings.deliveryInside)} inside Dhaka, {money(settings.deliveryOutside)} outside</p>
            <p className="flex gap-2"><ShieldCheck size={16} className="text-[#a97c46]" /> Genuine leather · Easy size exchange (unused, within 7 days)</p>
          </div>
          <h2 className="font-serif mt-8 text-xl">Details & Care</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5d4a36]">{p.details}</p>
        </div>
      </div>
      {related.length > 0 && <>
        <h2 className="font-serif mt-16 text-3xl">You may also like</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
      </>}
    </section>
  );
}
