"use client";
import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Heart, MessageCircle, Minus, Phone, Plus, RefreshCcw, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useStore } from "@/components/store";
import { ProductCard, ProductSlideshow } from "@/components/ui";
import { discountPercent, money, productColours, productImages, totalStock } from "@/lib/types";
import { categoryName, colourName } from "@/lib/i18n";

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { products, addToCart, setCartOpen, setRequestProduct, toggleWishlist, isWishlisted, settings, t, lang } = useStore();
  const p = products.find((x) => x.slug === slug && x.active);
  const [colour, setColour] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const [notice, setNotice] = useState("");
  const [imgIdx, setImgIdx] = useState(0);
  const colours = useMemo(() => (p ? productColours(p) : []), [p]);
  if (!p) return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="font-serif text-3xl">{t("productNotFound")}</h1>
      <Link href="/shop" className="btn-dark mt-6 inline-block px-6 py-3 text-sm">{t("backToShop")}</Link>
    </div>
  );
  const activeColour = colour && colours.some((c) => c.colour === colour) ? colour : colours[0]?.colour;
  const colourVariants = p.variants.filter((v) => v.colour === activeColour);
  const chosen = colourVariants.find((v) => v.size === size);
  const related = products.filter((x) => x.active && x.id !== p.id &&
    (x.category === p.category || totalStock(x) > 0)).slice(0, 4);
  const off = discountPercent(p);

  const pickColour = (c: string) => {
    setColour(c); setSize(null); setMsg("");
    const soldOut = p.variants.filter((v) => v.colour === c).every((v) => v.stock <= 0);
    setNotice(soldOut ? t("colourUnavailable") : "");
  };
  const pickSize = (v: (typeof colourVariants)[number]) => {
    if (v.stock <= 0) { setNotice(t("sizeUnavailable")); return; }
    setSize(v.size);
    setNotice(v.stock <= 3 ? t("sizeStockLeft", { n: v.stock, size: v.size }) : "");
  };
  const ensureSelection = () => {
    if (!activeColour) { setMsg(t("pickColourFirst")); return false; }
    if (!size || !chosen || chosen.stock <= 0) { setMsg(t("pickSizeFirst")); setNotice(t("sizeUnavailable")); return false; }
    return true;
  };
  const add = () => {
    if (!ensureSelection()) return;
    addToCart({ productId: p.id, size: size!, colour: activeColour!, qty });
    setMsg(t("addedToCart", { colour: colourName(lang, activeColour!), size: size! }));
    setCartOpen(true);
  };
  const buyNow = () => {
    if (!ensureSelection()) return;
    addToCart({ productId: p.id, size: size!, colour: activeColour!, qty });
    router.push("/checkout");
  };

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 pb-28 lg:pb-14">
      <p className="text-xs text-[#7d6a58]">
        <Link href="/shop" className="hover:underline">{t("shop")}</Link> /{" "}
        <Link href={`/shop?cat=${encodeURIComponent(p.category)}`} className="hover:underline">{categoryName(lang, p.category)}</Link> / {p.name}
      </p>
      <div className="mt-5 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-lg border border-[#291a10]/10 shadow-sm">
            <ProductSlideshow p={p} tall index={imgIdx} onIndex={setImgIdx} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {productImages(p).length > 0
              ? productImages(p).map((src, i) => (
                  <button key={src + i} onClick={() => setImgIdx(i)} aria-label={`Photo ${i + 1}`}
                    className={`h-14 w-20 overflow-hidden rounded-md border-2 transition hover:opacity-90 ${imgIdx === i ? "border-[#b08a4f]" : "border-transparent"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))
              : colours.map((c, i) => (
                  <button key={c.colour} onClick={() => { pickColour(c.colour); setImgIdx(i); }} title={c.colour} aria-label={c.colour}
                    className={`h-14 w-20 overflow-hidden rounded-md border-2 transition hover:opacity-90 ${imgIdx === i ? "border-[#b08a4f]" : "border-transparent"}`}
                    style={{ background: `radial-gradient(circle at 70% 20%, ${c.colourHex}, #241407 75%)` }} />
                ))}
          </div>
        </div>
        <div>
          <p className="eyebrow">{categoryName(lang, p.category)} · {settings.brandName}</p>
          <h1 className="font-serif mt-2 text-4xl">{p.name}</h1>
          <p className="font-serif mt-4 text-3xl">{money(p.price)}{" "}
            {p.comparePrice && off > 0 ? <>
              <span className="text-lg text-[#7d6a58] line-through">{money(p.comparePrice)}</span>{" "}
              <span className="rounded-full bg-[#8a3b1d] px-2.5 py-1 align-middle font-sans text-xs font-bold text-white">-{off}%</span>
              <span className="ml-2 align-middle font-sans text-sm font-semibold text-[#5a6b2a]">{t("saveAmount", { amount: money(p.comparePrice - p.price) })}</span>
            </> : null}
          </p>
          <p className="mt-1 text-sm font-semibold">
            {totalStock(p) > 0
              ? <span className="text-[#5d6b35]">● {t("inStockWord")}</span>
              : <span className="text-[#8a3b1d]">{t("outOfStockCall", { phone: settings.phone })}</span>}
          </p>
          <p className="mt-4 leading-relaxed text-[#5d4a36]">{p.description}</p>

          <div className="mt-6">
            <span className="label">{t("chooseColour")}: <b>{activeColour ? colourName(lang, activeColour) : ""}</b></span>
            <div className="flex flex-wrap gap-2">
              {colours.map((c) => {
                const soldOut = p.variants.filter((v) => v.colour === c.colour).every((v) => v.stock <= 0);
                return (
                  <button key={c.colour} onClick={() => pickColour(c.colour)}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition hover:border-[#291a10] hover:shadow-sm ${activeColour === c.colour ? "border-[#291a10] bg-[#291a10] text-white" : "border-[#291a10]/25 bg-[#fdfaf4]"} ${soldOut ? "opacity-45" : ""}`}>
                    <span className="h-4 w-4 rounded-full border border-black/25" style={{ background: c.colourHex }} />
                    {colourName(lang, c.colour)}{soldOut ? ` · ${t("outOfStock")}` : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5">
            <span className="label">{t("chooseSize")} *
              <Link href="/size-guide" className="ml-3 font-semibold normal-case tracking-normal text-[#a97c46] underline">{t("sizeGuideLink")}</Link>
            </span>
            <div className="flex flex-wrap gap-2">
              {colourVariants.map((v) => (
                <button key={v.id} onClick={() => pickSize(v)}
                  className={`h-11 min-w-12 px-2 rounded border font-semibold transition ${size === v.size ? "bg-[#291a10] text-white" : "border-[#291a10]/25 bg-[#fdfaf4] hover:border-[#291a10] hover:shadow-sm"} ${v.stock <= 0 ? "opacity-35 line-through" : ""}`}>
                  {v.size}
                </button>
              ))}
            </div>
            {chosen && chosen.stock > 3 && (
              <p className="mt-2 text-xs text-[#7d6a58]">{t("sizeInStock", { n: chosen.stock, size: chosen.size })}</p>
            )}
            {notice && <p className="mt-3 rounded bg-[#f8ecd4] px-3 py-2 text-sm font-medium text-[#6b4a1f]">⚠ {notice}</p>}
          </div>

          <div className="mt-5 flex items-center gap-3"><span className="label !mb-0">{t("qty")}</span>
            <button onClick={() => toggleWishlist(p.id)} aria-label={t("wishlist")} title={t("wishlist")}
              className={`ml-auto flex items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-bold uppercase tracking-wide transition hover:scale-[1.03] ${isWishlisted(p.id) ? "border-[#8a3b1d] bg-[#8a3b1d] text-white" : "border-[#291a10]/25 bg-[#fdfaf4]"}`}>
              <Heart size={15} fill={isWishlisted(p.id) ? "currentColor" : "none"} /> {t("wishlist")}
            </button>
            <span className="flex items-center gap-4 rounded border border-[#291a10]/25 bg-[#fdfaf4] px-3 py-2">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="-"><Minus size={14} /></button>{qty}
              <button onClick={() => setQty(Math.min(5, qty + 1))} aria-label="+"><Plus size={14} /></button>
            </span>
          </div>
          {msg && <p className="mt-3 text-sm font-semibold text-[#7a5a2e]">{msg}</p>}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <button className="btn-dark flex items-center justify-center gap-2 py-3.5 text-sm uppercase" onClick={buyNow}>
              <Banknote size={16} /> {t("buyNow")}
            </button>
            <button className="btn-outline flex items-center justify-center gap-2 py-3.5 text-sm font-bold uppercase" onClick={add}>
              <ShoppingBag size={16} /> {t("addToCart")}
            </button>
            <button className="btn-outline py-3.5 text-sm font-bold uppercase" onClick={() => setRequestProduct(p)}>
              {t("requestOrder")}
            </button>
          </div>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <a href={`tel:${settings.phone}`} className="flex items-center gap-1.5 font-semibold hover:underline"><Phone size={14} /> {t("callToOrder", { phone: settings.phone })}</a>
            <a href={`https://wa.me/88${settings.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`${p.name} — ${activeColour || ""} ${size || ""}`)}`}
              target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-semibold hover:underline">
              <MessageCircle size={14} /> {t("whatsapp")}
            </a>
          </p>

          <div className="mt-6 space-y-2.5 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-4 text-sm">
            <p className="flex gap-2"><Truck size={16} className="shrink-0 text-[#a97c46]" /> {t("codLine", { inside: money(settings.deliveryInside), outside: money(settings.deliveryOutside) })}</p>
            <p className="flex gap-2"><Truck size={16} className="shrink-0 text-[#a97c46]" /> {t("deliveryTime")}</p>
            <p className="flex gap-2"><ShieldCheck size={16} className="shrink-0 text-[#a97c46]" /> {t("genuineLine")}</p>
            <p className="flex gap-2"><RefreshCcw size={16} className="shrink-0 text-[#a97c46]" /> <Link href="/refund" className="underline">{t("refund")}</Link> · <Link href="/delivery" className="underline">{t("deliveryInfo")}</Link></p>
          </div>

          <h2 className="font-serif mt-8 text-xl">{t("detailsCare")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5d4a36]">{p.details}</p>
          <h2 className="font-serif mt-6 text-xl">{t("specifications")}</h2>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {[
                [t("specCategory"), categoryName(lang, p.category)],
                [t("specColour"), colours.map((c) => colourName(lang, c.colour)).join(", ")],
                [t("chooseSize"), [...new Set(p.variants.map((v) => v.size))].join(", ")],
                [t("specMaterial"), t("specMaterialVal")],
                [t("specOrigin"), t("specOriginVal")],
                [t("specPayment"), t("specPaymentVal")],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-[#291a10]/8">
                  <td className="w-36 py-2 font-semibold text-[#7d6a58]">{k}</td><td className="py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {related.length > 0 && <>
        <h2 className="font-serif mt-16 text-3xl">{t("youMayLike")}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
      </>}

      {/* Sticky mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-[#291a10]/15 bg-[#f8f3ea]/97 px-4 py-3 shadow-[0_-4px_20px_rgba(41,26,16,.15)] lg:hidden">
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold">{p.name}</span>
          <span className="font-serif text-lg">{money(p.price)}</span>
        </span>
        <button onClick={add} className="btn-outline ml-auto px-4 py-3 text-[12px] font-bold uppercase">{t("addToCart")}</button>
        <button onClick={buyNow} className="btn-dark px-5 py-3 text-[12px] uppercase">{t("buyNow")}</button>
      </div>
    </section>
  );
}
