"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead, ProductCard } from "@/components/ui";
import { categoryName } from "@/lib/i18n";
import { money } from "@/lib/types";

export default function Categories() {
  const { categories, products, t, lang } = useStore();
  const active = products.filter((p) => p.active);
  const groupOf = (name: string) => categories.find((c) => c.name === name)?.group || name;
  const groups = [...new Set(categories.map((c) => c.group || c.name))];
  return (
    <>
      <PageHead eyebrow={t("categoriesEyebrow")} title={t("categoriesTitle")} sub={t("categoriesSub")} />
      <section className="mx-auto max-w-[1180px] px-4 pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => {
            const items = active.filter((p) => groupOf(p.category) === group);
            const from = items.length ? Math.min(...items.map((p) => p.price)) : null;
            const subs = categories.filter((c) => (c.group || c.name) === group && c.name !== group);
            return (
              <article key={group} className="overflow-hidden rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] shadow-sm transition hover:shadow-md">
                <Link href={`/shop?cat=${encodeURIComponent(group)}`} className="block p-6 pb-4">
                  <div className="flex items-center justify-between text-[11px] font-bold tracking-[.16em] text-[#a97c46]">
                    <span>{t("designs", { n: items.length })}</span><ArrowRight size={15} />
                  </div>
                  <h2 className="font-serif mt-8 text-3xl">{categoryName(lang, group)}</h2>
                  <p className="mt-1 text-[13px] text-[#7d6a58]">
                    {categories.find((c) => c.name === group)?.description}
                    {from !== null && <> · <b className="text-[#291a10]">{t("fromPrice", { price: money(from) })}</b></>}
                  </p>
                </Link>
                {subs.length > 0 && (
                  <div className="flex flex-wrap gap-2 px-6 pb-4">
                    {subs.map((c) => (
                      <Link key={c.id} href={`/shop?cat=${encodeURIComponent(c.name)}`}
                        className="rounded-full border border-[#291a10]/25 bg-[#fdfaf4] px-3 py-1 text-[12px] font-semibold transition hover:border-[#291a10] hover:bg-[#291a10] hover:text-white">
                        {categoryName(lang, c.name)}
                      </Link>
                    ))}
                  </div>
                )}
                {items[0] && (
                  <div className="px-4 pb-4"><ProductCard p={items.find((p) => p.featured) || items[0]} /></div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
