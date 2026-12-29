"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead, ProductCard } from "@/components/ui";

export default function WishlistPage() {
  const { products, wishlist, toggleWishlist, addToCart, setCartOpen, t } = useStore();
  const items = wishlist.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  return (
    <section className="mx-auto max-w-[1180px] px-4 pb-20">
      <PageHead eyebrow={t("wishlist")} title={t("wishlist")} sub={items.length ? undefined : t("wishlistEmptySub")} />
      {items.length === 0 ? (
        <div className="mx-auto max-w-md rounded-xl border border-[#291a10]/10 bg-[#f8f3ea] p-10 text-center">
          <Heart className="mx-auto text-[#a97c46]" size={44} />
          <h2 className="font-serif mt-4 text-2xl">{t("wishlistEmpty")}</h2>
          <Link href="/shop" className="btn-dark mt-6 inline-block px-8 py-3 text-[13px] uppercase">{t("explore")}</Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => {
            const v = p!.variants.find((x) => x.stock > 0);
            return (
              <div key={p!.id}>
                <ProductCard p={p!} />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button disabled={!v} onClick={() => { if (!v) return; addToCart({ productId: p!.id, size: v.size, colour: v.colour, qty: 1 }); toggleWishlist(p!.id); setCartOpen(true); }}
                    className="btn-dark py-2.5 text-[12px] uppercase disabled:opacity-40">{v ? t("moveToCart") : t("outOfStock")}</button>
                  <button onClick={() => toggleWishlist(p!.id)} className="btn-outline py-2.5 text-[12px] font-bold">{t("remove")}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
