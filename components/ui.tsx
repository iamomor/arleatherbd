"use client";
import Link from "next/link";
import { useStore } from "./store";
import { discountPercent, money, productColours, totalStock, type Product } from "@/lib/types";
import { categoryName, colourName } from "@/lib/i18n";
import { Eye, Heart } from "lucide-react";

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
  const { settings } = useStore();
  if (p.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.imageUrl} alt={p.name} className={`w-full ${tall ? "h-96" : "h-52"} object-cover`} />;
  }
  return (
    <div className={`relative w-full ${tall ? "h-96" : "h-52"} overflow-hidden bg-[radial-gradient(circle_at_70%_20%,#5a3a1e,#241407_65%)] flex items-center justify-center`}>
      <ShoeArt className={tall ? "w-2/3" : "w-3/4"} />
      <span className="absolute bottom-3 left-4 text-[10px] font-bold tracking-[.14em] text-[#e8d5b5]">● {settings.brandName.toUpperCase()}<br />HAZARIBAGH WORKSHOP</span>
      <span className="absolute bottom-3 right-4 text-[9px] font-bold tracking-[.14em] text-[#c39a63] text-right">{settings.brandName.toUpperCase()}<br />GENUINE LEATHER</span>
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { setRequestProduct, setQuickView, toggleWishlist, isWishlisted, t, lang } = useStore();
  const wished = isWishlisted(p.id);
  const off = discountPercent(p);
  const stock = totalStock(p);
  return (
    <article className="group relative overflow-hidden rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      {off > 0 && <span className="absolute left-3 top-3 z-10 rounded-full bg-[#8a3b1d] px-2.5 py-1 text-[11px] font-bold text-white shadow">-{off}%</span>}
      {stock <= 0 && <span className="absolute right-14 top-3 z-10 rounded-full bg-[#291a10] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-[#e8d5b5] shadow">{t("outOfStock")}</span>}
      <button onClick={() => toggleWishlist(p.id)} aria-label={wished ? t("removeFromWishlist") : t("addToWishlist")} title={t("wishlist")}
        className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full shadow transition hover:scale-110 ${wished ? "bg-[#8a3b1d] text-white" : "bg-[#fdfaf4]/95 text-[#291a10]"}`}>
        <Heart size={17} fill={wished ? "currentColor" : "none"} />
      </button>
      <button onClick={() => setQuickView(p)} aria-label={t("quickView")} title={t("quickView")}
        className="absolute bottom-[calc(100%-13rem)] right-3 z-10 flex items-center gap-1.5 rounded-full bg-[#291a10]/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#f6f1ea] opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100">
        <Eye size={13} /> {t("quickView")}
      </button>
      <Link href={`/product/${p.slug}`}><ProductImage p={p} /></Link>
      <div className="p-4">
        <p className="text-[10px] font-bold tracking-[.18em] text-[#a97c46] uppercase">{categoryName(lang, p.category)}</p>
        <Link href={`/product/${p.slug}`}><h3 className="font-serif text-[19px] leading-snug mt-1">{p.name}</h3></Link>
        <p className="mt-1 line-clamp-2 text-[13px] text-[#7d6a58]">{p.description}</p>
        <div className="mt-3 flex items-end justify-between">
          <span className="flex items-center gap-1.5 text-[13px]">
            {productColours(p).map((c) => (
              <span key={c.colour} title={c.colour} className="h-4 w-4 rounded-full border border-black/20" style={{ background: c.colourHex }} />
            ))}
            <span className="ml-1">{productColours(p).map((c) => colourName(lang, c.colour)).join(" / ")}</span>
          </span>
          <span className="text-right">{off > 0 && p.comparePrice ? <span className="mr-1.5 text-[13px] text-[#7d6a58] line-through">{money(p.comparePrice)}</span> : null}<span className="font-serif text-lg">{money(p.price)}</span><span className="block text-[9px] tracking-[.14em] text-[#a97c46]">{stock > 0 ? t("inStock") : t("outOfStock").toUpperCase()}</span></span>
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

import { useState } from "react";
import { divisions, districts } from "@/lib/seed";
import type { Order } from "@/lib/types";

/** Customer + delivery fields shared by Checkout and Request Order.
 *  Field names match the order API: name, phone, altPhone, email,
 *  division, district, area, address, postcode, notes. */
export function DeliveryFields({ district, setDistrict }: {
  district?: string; setDistrict?: (d: string) => void;
}) {
  const { t } = useStore();
  const [division, setDivision] = useState("Dhaka");
  return (
    <>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div><label className="label">{t("fullName")}</label><input name="name" required className="input" placeholder={t("namePh")} /></div>
        <div><label className="label">{t("phoneNumber")}</label><input name="phone" required className="input" placeholder="01XXXXXXXXX" inputMode="tel" />
          <p className="mt-1 text-[11px] text-[#7d6a58]">{t("phoneHelp")}</p></div>
        <div><label className="label">{t("altPhone")}</label><input name="altPhone" className="input" placeholder="01XXXXXXXXX" inputMode="tel" /></div>
        <div><label className="label">{t("emailOptional")}</label><input name="email" type="email" className="input" placeholder="you@example.com" /></div>
        <div><label className="label">{t("division")}</label>
          <select name="division" value={division} onChange={(e) => setDivision(e.target.value)} className="input">
            {divisions.map((d) => <option key={d}>{d}</option>)}
          </select></div>
        <div><label className="label">{t("district")}</label>
          {setDistrict
            ? <select name="district" value={district} onChange={(e) => setDistrict(e.target.value)} className="input">{districts.map((d) => <option key={d}>{d}</option>)}</select>
            : <select name="district" className="input">{districts.map((d) => <option key={d}>{d}</option>)}</select>}
        </div>
        <div><label className="label">{t("area")}</label><input name="area" required className="input" placeholder={t("areaPh")} /></div>
        <div><label className="label">{t("postcode")}</label><input name="postcode" className="input" placeholder="e.g. 1205" inputMode="numeric" maxLength={4} /></div>
      </div>
      <div className="mt-4"><label className="label">{t("fullAddress")}</label>
        <input name="address" required className="input" placeholder={t("addressPh")} /></div>
      <div className="mt-4"><label className="label">{t("orderNotes")}</label>
        <textarea name="notes" rows={2} className="input" placeholder={t("notesPh")} /></div>
    </>
  );
}

export const orderAddressLine = (o: Order) =>
  [o.address, o.area, o.district, o.division ? `${o.division} Division` : "", o.postcode]
    .filter(Boolean).join(", ");

const timelineSteps = [
  { key: "pending", label: "timelinePlaced", sub: "timelinePlacedSub" },
  { key: "confirmed", label: "timelineConfirmed", sub: "timelineConfirmedSub" },
  { key: "shipped", label: "timelineShipped", sub: "timelineShippedSub" },
  { key: "delivered", label: "timelineDelivered", sub: "timelineDeliveredSub" },
] as const;

export function StatusBadge({ status }: { status: Order["status"] }) {
  const { t } = useStore();
  const key = { pending: "statusPending", confirmed: "statusConfirmed", shipped: "statusShipped",
    delivered: "statusDelivered", cancelled: "statusCancelled" } as const;
  return <span className="rounded-full bg-[#291a10] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#e8d5b5]">{t(key[status])}</span>;
}

export function OrderTimeline({ status }: { status: Order["status"] }) {
  const { t } = useStore();
  if (status === "cancelled")
    return <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm font-semibold text-red-900">{t("orderCancelled")}</p>;
  const idx = timelineSteps.findIndex((s) => s.key === status);
  return (
    <ol className="mt-4 flex items-start">
      {timelineSteps.map((s, i) => (
        <li key={s.key} className="relative flex-1 text-center">
          {i > 0 && <span className={`absolute left-[-50%] top-3 h-0.5 w-full ${i <= idx ? "bg-[#7a5a2e]" : "bg-[#291a10]/15"}`} />}
          <span className={`relative z-10 mx-auto grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold ${i <= idx ? "bg-[#291a10] text-[#e8d5b5]" : "bg-[#e8dcc8] text-[#7d6a58]"}`}>{i <= idx ? "✓" : i + 1}</span>
          <span className={`mt-1 block text-[11px] font-bold uppercase tracking-wide ${i <= idx ? "text-[#291a10]" : "text-[#7d6a58]"}`}>{t(s.label)}</span>
          <span className="block text-[10px] text-[#7d6a58]">{t(s.sub)}</span>
        </li>
      ))}
    </ol>
  );
}
