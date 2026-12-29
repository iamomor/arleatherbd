"use client";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead, ShoeArt } from "@/components/ui";
import { money } from "@/lib/types";
import { colourName } from "@/lib/i18n";

export default function CartPage() {
  const { cart, products, updateCart, removeCart, settings, t, lang } = useStore();
  const lines = cart.map((c, i) => ({ c, i, p: products.find((x) => x.id === c.productId) })).filter((x) => x.p);
  const subtotal = lines.reduce((a, x) => a + x.p!.price * x.c.qty, 0);
  return (
    <>
      <PageHead eyebrow={t("yourSelection")} title={t("shoppingCart")} />
      <section className="mx-auto max-w-3xl px-4 pb-16">
        {lines.length === 0 ? (
          <div className="text-center"><p className="text-[#7d6a58]">{t("cartEmpty")}</p>
          <Link href="/shop" className="btn-dark mt-6 inline-block px-8 py-3 text-sm uppercase">{t("explore")}</Link></div>
        ) : <>
          {lines.map(({ c, i, p }) => (
            <div key={i} className="mb-3 flex gap-4 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-4">
              <div className="grid h-20 w-24 shrink-0 place-items-center rounded bg-[#291a10]"><ShoeArt className="w-20" /></div>
              <div className="flex-1">
                <Link href={`/product/${p!.slug}`} className="font-serif text-lg">{p!.name}</Link>
                <p className="text-xs text-[#7d6a58]">{t("sizeWord")} {c.size} · {colourName(lang, c.colour)}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="flex items-center gap-3">
                    <button onClick={() => updateCart(i, c.qty - 1)}><Minus size={14} /></button>{c.qty}
                    <button onClick={() => updateCart(i, c.qty + 1)}><Plus size={14} /></button>
                  </span><b>{money(p!.price * c.qty)}</b>
                </div>
                <button onClick={() => removeCart(i)} className="mt-1 text-xs text-red-800 underline">{t("remove")}</button>
              </div>
            </div>
          ))}
          <div className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5">
            <p className="flex justify-between"><span>{t("subtotal")}</span><b>{money(subtotal)}</b></p>
            <p className="mt-1 text-xs text-[#7d6a58]">{t("deliveryAtCheckout", { inside: money(settings.deliveryInside), outside: money(settings.deliveryOutside) })}</p>
            <Link href="/checkout" className="btn-dark mt-4 block py-3.5 text-center text-sm uppercase">{t("checkoutCod")}</Link>
          </div>
        </>}
      </section>
    </>
  );
}
