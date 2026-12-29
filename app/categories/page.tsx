"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead } from "@/components/ui";

export default function Categories() {
  const { categories, products } = useStore();
  return (
    <>
      <PageHead eyebrow="Curated Silhouettes" title="Shop by Category" sub="Men's and women's shoes, bags, belts, wallets and accessories — all genuine leather." />
      <section className="mx-auto grid max-w-[1180px] gap-4 px-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => (
          <Link key={c.id} href={`/shop?cat=${encodeURIComponent(c.name)}`} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between text-[11px] font-bold tracking-[.16em] text-[#a97c46]">
              <span>{products.filter((p) => p.active && (p.category === c.name || categories.find((x) => x.name === p.category)?.group === (c.group || c.name) && c.name === (c.group || c.name))).length} DESIGNS</span><ArrowRight size={15} />
            </div>
            <h2 className="font-serif mt-14 text-2xl">{c.name}</h2>
            <p className="mt-1 text-[13px] text-[#7d6a58]">{c.description}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
