"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead, ProductCard } from "@/components/ui";
import { filterProducts } from "@/lib/filter.mjs";
import { categoryName, colourName } from "@/lib/i18n";

function ShopInner() {
  const { products, categories, settings, t, lang } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") || "");
  const [cat, setCat] = useState(params.get("cat") || "All");
  const [size, setSize] = useState(params.get("size") || "");
  const [colour, setColour] = useState(params.get("colour") || "All");
  const [minPrice, setMinPrice] = useState(params.get("min") || "");
  const [maxPrice, setMaxPrice] = useState(params.get("max") || "");
  const [availability, setAvailability] = useState(params.get("stock") || "all");
  const [onSale, setOnSale] = useState(params.get("sale") === "1");
  const [sort, setSort] = useState(params.get("sort") || "featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const active = useMemo(() => products.filter((p) => p.active), [products]);
  const groupOf = useMemo(() => {
    const map = new Map(categories.map((c) => [c.name, c.group || c.name]));
    return (name: string) => map.get(name) || name;
  }, [categories]);
  const groups = useMemo(() => [...new Set(categories.map((c) => c.group || c.name))], [categories]);
  const subcats = useMemo(
    () => categories.filter((c) => (c.group || c.name) === cat && c.name !== cat),
    [categories, cat],
  );
  const colours = useMemo(() => [...new Set(active.flatMap((p) => [p.colour, ...p.variants.map((v) => v.colour)]))].sort(), [active]);
  const sizes = useMemo(() => {
    const all = [...new Set(active.flatMap((p) => p.variants.map((v) => String(v.size))))];
    const rank = (s: string) => (s === "Free Size" ? 999 : Number(s) || 500);
    return all.sort((a, b) => rank(a) - rank(b));
  }, [active]);

  const list = useMemo(
    () => filterProducts(active, { q, cat, groupOf, minPrice, maxPrice, size, colour, availability, onSale, sort }),
    [active, q, cat, groupOf, minPrice, maxPrice, size, colour, availability, onSale, sort],
  );

  // URL sync so filtered views are shareable / back-button friendly.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (cat !== "All") sp.set("cat", cat);
    if (size) sp.set("size", size);
    if (colour !== "All") sp.set("colour", colour);
    if (minPrice) sp.set("min", minPrice);
    if (maxPrice) sp.set("max", maxPrice);
    if (availability !== "all") sp.set("stock", availability);
    if (onSale) sp.set("sale", "1");
    if (sort !== "featured") sp.set("sort", sort);
    const qs = sp.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, cat, size, colour, minPrice, maxPrice, availability, onSale, sort]);

  const clearAll = () => {
    setQ(""); setCat("All"); setSize(""); setColour("All");
    setMinPrice(""); setMaxPrice(""); setAvailability("all"); setOnSale(false); setSort("featured");
  };
  const hasFilters = q || cat !== "All" || size || colour !== "All" || minPrice || maxPrice || availability !== "all" || onSale;

  const pill = (activePill: boolean) =>
    `rounded px-3 py-1.5 text-[13px] font-semibold transition hover:border-[#291a10] ${activePill ? "bg-[#291a10] text-white" : "border border-[#291a10]/25 bg-[#fdfaf4]"}`;

  return (
    <>
      <PageHead eyebrow={t("catalogEyebrow", { brand: settings.brandName })} title={t("collectionTitle")} sub={t("collectionSub")} />
      <section className="mx-auto max-w-[1180px] px-4 pb-16">
        <div className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-[220px] flex-1">
              <Search size={16} className="absolute left-3 top-3 text-[#7d6a58]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchShop")} className="input pl-9" />
            </label>
            <label className="flex items-center gap-2 whitespace-nowrap text-sm">{t("sortBy")}
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto">
                <option value="featured">{t("sortFeatured")}</option>
                <option value="low">{t("sortLow")}</option>
                <option value="high">{t("sortHigh")}</option>
                <option value="name">{t("sortName")}</option>
                <option value="discount">{t("sortDiscount")}</option>
              </select>
            </label>
            <button onClick={() => setFiltersOpen(!filtersOpen)} className="btn-outline flex items-center gap-2 px-4 py-2.5 text-sm lg:hidden">
              <SlidersHorizontal size={15} /> {t("filters")}
            </button>
          </div>

          <div className={`${filtersOpen ? "block" : "hidden"} lg:block`}>
            <div className="mt-4 flex flex-wrap gap-2">
              {["All", ...groups].map((c) => (
                <button key={c} onClick={() => setCat(c)} className={pill(cat === c)}>
                  {c === "All" ? t("allProducts") : categoryName(lang, c)}
                </button>
              ))}
              {subcats.map((c) => (
                <button key={c.id} onClick={() => setCat(c.name)} className={pill(cat === c.name)}>{categoryName(lang, c.name)}</button>
              ))}
            </div>

            <div className="mt-4 grid gap-3 border-t border-[#291a10]/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <span className="label">{t("priceRange")}</span>
                <div className="flex items-center gap-2">
                  <input type="number" min={0} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder={t("min")} className="input" />
                  <span className="text-[#7d6a58]">–</span>
                  <input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder={t("max")} className="input" />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[[t("under1500"), "", "1500"], ["৳1,500–3,500", "1500", "3500"], ["৳3,500–6,000", "3500", "6000"], ["৳6,000+", "6000", ""]].map(([label, lo, hi]) => (
                    <button key={label} onClick={() => { setMinPrice(lo); setMaxPrice(hi); }}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${minPrice === lo && maxPrice === hi && (lo || hi) ? "bg-[#291a10] text-white" : "border border-[#291a10]/25 bg-[#fdfaf4]"}`}>{label}</button>
                  ))}
                </div>
              </div>
              <div>
                <span className="label">{t("sizeLabel")}</span>
                <select value={size} onChange={(e) => setSize(e.target.value)} className="input">
                  <option value="">{t("allSizes")}</option>
                  {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <span className="label">{t("colourLabel")}</span>
                <select value={colour} onChange={(e) => setColour(e.target.value)} className="input">
                  <option value="All">{t("allColours")}</option>
                  {colours.map((c) => <option key={c} value={c}>{colourName(lang, c)}</option>)}
                </select>
              </div>
              <div>
                <span className="label">{t("availabilityLabel")}</span>
                <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="input">
                  <option value="all">{t("availAll")}</option>
                  <option value="in">{t("availIn")}</option>
                  <option value="out">{t("availOut")}</option>
                </select>
              </div>
              <div className="flex flex-col justify-end gap-2">
                <label className="flex items-center gap-2 rounded border border-[#291a10]/25 bg-[#fdfaf4] px-3 py-2.5 text-sm font-semibold">
                  <input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} />
                  {t("onSaleOnly")}
                </label>
                {hasFilters && (
                  <button onClick={clearAll} className="flex items-center justify-center gap-1 text-sm font-semibold text-[#8a3b1d] underline">
                    <X size={14} /> {t("clearFilters")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        <p className="mt-5 text-sm text-[#7d6a58]">{t("showing", { a: list.length, b: active.length })}</p>
        {list.length === 0
          ? <div className="mt-10 text-center text-[#7d6a58]"><p>{t("noMatch")}</p>
              <button onClick={clearAll} className="btn-dark mt-4 px-6 py-2.5 text-sm uppercase">{t("clearFiltersBtn")}</button></div>
          : <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </section>
    </>
  );
}
export default function Shop() { return <Suspense><ShopInner /></Suspense>; }
