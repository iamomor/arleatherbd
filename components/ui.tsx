"use client";
import Link from "next/link";
import { useStore } from "./store";
import { discountPercent, money, totalStock, type Product } from "@/lib/types";

export function ShoeArt({ className = "w-3/4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 140" className={className} fill="none" aria-hidden>
      <path d="M16 104 C34 97 66 91 98 80 C124 71 142 58 158 43 L176 28 C186 40 202 48 224 51 C248 54 268 57 278 64 L284 106 L210 106 C176 103 140 101 104 102 C68 103 36 105 16 104 Z" fill="#6b4423" opacity=".92" />
      <path d="M16 104 C34 97 66 91 98 80 C124 71 142 58 158 43 L176 28 C186 40 202 48 224 51 C248 54 268 57 278 64 L284 106" stroke="#c39a63" strokeWidth="2" />
      <path d="M14 106 L286 106 L286 113 L238 113 L234 126 L196 126 L192 113 L22 113 C16 113 13 110 14 106 Z" fill="#3a2312" stroke="#c39a63" strokeWidth="1.5" />
      <path d="M86 84 C96 92 100 98 101 105" stroke="#e8d5b5" strokeWidth="2" strokeDasharray="4 4" />
      <path d="M140 62 l20 7 M152 50 l20 7 M164 39 l19 7" stroke="#e8d5b5" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M224 51 C232 68 234 86 233 105" stroke="#e8d5b5" strokeWidth="1.5" strokeDasharray="4 4" opacity=".7" />
    </svg>
  );
}

export function ProductImage({ p, tall = false }: { p: Product; tall?: boolean }) {
  if (p.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.imageUrl} alt={p.name} className={`w-full ${tall ? "h-96" : "h-52"} object-cover`} />;
  }
  return (
    <div className={`relative w-full ${tall ? "h-96" : "h-52"} overflow-hidden bg-[radial-gradient(circle_at_70%_20%,#5a3a1e,#241407_65%)] flex items-center justify-center`}>
      <ShoeArt className={tall ? "w-2/3" : "w-3/4"} />
      <span className="absolute bottom-3 left-4 text-[10px] font-bold tracking-[.14em] text-[#e8d5b5]">● PHOTO COMING<br />SOON</span>
      <span className="absolute bottom-3 right-4 text-[9px] font-bold tracking-[.14em] text-[#c39a63] text-right">AR LEATHER<br />HAZARIBAGH</span>
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { setRequestProduct, t } = useStore();
  const off = discountPercent(p);
  const stock = totalStock(p);
  return (
    <article className="relative overflow-hidden rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] shadow-sm hover:shadow-md transition">
      {off > 0 && <span className="absolute left-3 top-3 z-10 rounded-full bg-[#8a3b1d] px-2.5 py-1 text-[11px] font-bold text-white shadow">-{off}%</span>}
      {stock <= 0 && <span className="absolute right-3 top-3 z-10 rounded-full bg-[#291a10] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-[#e8d5b5] shadow">Out of Stock</span>}
      <Link href={`/product/${p.slug}`}><ProductImage p={p} /></Link>
      <div className="p-4">
        <p className="text-[10px] font-bold tracking-[.18em] text-[#a97c46] uppercase">{p.category} · Demo Data</p>
        <Link href={`/product/${p.slug}`}><h3 className="font-serif text-[19px] leading-snug mt-1">{p.name}</h3></Link>
        <p className="mt-1 line-clamp-2 text-[13px] text-[#7d6a58]">{p.description}</p>
        <div className="mt-3 flex items-end justify-between">
          <span className="flex items-center gap-2 text-[13px]"><span className="h-4 w-4 rounded-full border border-black/20" style={{ background: p.colourHex }} />{p.colour}</span>
          <span className="text-right">{off > 0 && p.comparePrice ? <span className="mr-1.5 text-[13px] text-[#7d6a58] line-through">{money(p.comparePrice)}</span> : null}<span className="font-serif text-lg">{money(p.price)}</span><span className="block text-[9px] tracking-[.14em] text-[#a97c46]">{stock > 0 ? "IN STOCK" : "OUT OF STOCK"}</span></span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href={`/product/${p.slug}`} className="btn-outline py-2.5 text-center text-[13px]">{t("view")}</Link>
          <button onClick={() => setRequestProduct(p)} className="btn-dark py-2.5 text-[12px] uppercase">{t("request")}</button>
        </div>
      </div>
    </article>
  );
}

export function PageHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 pb-8 text-center fade-up">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="font-serif mt-3 text-4xl md:text-5xl">{title}</h1>
      {sub && <p className="mt-3 text-[15px] text-[#7d6a58]">{sub}</p>}
    </div>
  );
}
