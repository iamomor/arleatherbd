"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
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
  const [drawer, setDrawer] = useState(false);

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
  const colours = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of active) {
      if (!map.has(p.colour)) map.set(p.colour, p.colourHex || "#3a2417");
      for (const v of p.variants) if (!map.has(v.colour)) map.set(v.colour, v.colourHex || p.colourHex || "#3a2417");
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [active]);
  const sizes = useMemo(() => {
    const all = [...new Set(active.flatMap((p) => p.variants.map((v) => String(v.size))))];
    const rank = (s: string) => (s === "Free Size" ? 999 : Number(s) || 500);
    return all.sort((a, b) => rank(a) - rank(b));
  }, [active]);

  const list = useMemo(
    () => filterProducts(active, { q, cat, groupOf, minPrice, maxPrice, size, colour, availability, onSale, sort }),
    [active, q, cat, groupOf, minPrice, maxPrice, size, colour, availability, onSale, sort],
  );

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
  const chips: { label: string; clear: () => void }[] = [
    ...(q ? [{ label: `“${q}”`, clear: () => setQ("") }] : []),
    ...(cat !== "All" ? [{ label: categoryName(lang, cat), clear: () => setCat("All") }] : []),
    ...(size ? [{ label: `${t("sizeLabel")} ${size}`, clear: () => setSize("") }] : []),
    ...(colour !== "All" ? [{ label: colourName(lang, colour), clear: () => setColour("All") }] : []),
    ...(minPrice || maxPrice ? [{ label: `৳${minPrice || "0"}–${maxPrice || "∞"}`, clear: () => { setMinPrice(""); setMaxPrice(""); } }] : []),
    ...(availability !== "all" ? [{ label: availability === "in" ? t("availIn") : t("availOut"), clear: () => setAvailability("all") }] : []),
    ...(onSale ? [{ label: t("onSaleOnly"), clear: () => setOnSale(false) }] : []),
  ];

  const section = (title: string, body: React.ReactNode, open = true) => (
    <details open={open} className="group border-b border-[#291a10]/10 py-4">
      <summary className="flex items-center justify-between text-[12px] font-bold uppercase tracking-[.14em] text-[#4a3826] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={15} className="text-[#a97c46] transition group-open:rotate-180" />
      </summary>
      <div className="pt-3">{body}</div>
    </details>
  );
  const optBtn = (on: boolean) =>
    `rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-[#291a10] ${on ? "bg-[#291a10] text-white" : "border border-[#291a10]/25 bg-[#fdfaf4]"}`;

  const filterBody = (
    <div>
      {section(t("categories"), (
        <div className="flex flex-wrap gap-1.5">
          {["All", ...groups].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={optBtn(cat === c)}>
              {c === "All" ? t("allProducts") : categoryName(lang, c)}
            </button>
          ))}
          {subcats.map((c) => (
            <button key={c.id} onClick={() => setCat(c.name)} className={optBtn(cat === c.name)}>{categoryName(lang, c.name)}</button>
          ))}
        </div>
      ))}
      {section(t("priceRange"), (
        <>
          <div className="flex items-center gap-2">
            <input type="number" min={0} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder={t("min")} className="input !py-2" />
            <span className="text-[#7d6a58]">–</span>
            <input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder={t("max")} className="input !py-2" />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[[t("under1500"), "", "1500"], ["৳1,500–3,500", "1500", "3500"], ["৳3,500–6,000", "3500", "6000"], ["৳6,000+", "6000", ""]].map(([label, lo, hi]) => (
              <button key={label} onClick={() => { setMinPrice(lo); setMaxPrice(hi); }}
                className={optBtn(minPrice === lo && maxPrice === hi && Boolean(lo || hi))}>{label}</button>
            ))}
          </div>
        </>
      ))}
      {section(t("sizeLabel"), (
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setSize("")} className={optBtn(!size)}>{t("allSizes")}</button>
          {sizes.map((s) => (
            <button key={s} onClick={() => setSize(size === s ? "" : s)} className={optBtn(size === s)}>{s}</button>
          ))}
        </div>
      ))}
      {section(t("colourLabel"), (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setColour("All")} className={optBtn(colour === "All")}>{t("allColours")}</button>
          {colours.map(([c, hex]) => (
            <button key={c} title={colourName(lang, c)} aria-label={colourName(lang, c)}
              onClick={() => setColour(colour === c ? "All" : c)}
              className={`h-8 w-8 rounded-full border transition hover:scale-110 ${colour === c ? "ring-2 ring-[#b08a4f] ring-offset-2 ring-offset-[#f8f3ea]" : "border-black/20"}`}
              style={{ background: hex }} />
          ))}
          {colour !== "All" && <span className="w-full text-[13px] font-semibold">{colourName(lang, colour)}</span>}
        </div>
      ))}
      {section(t("availabilityLabel"), (
        <div className="flex flex-wrap gap-1.5">
          {[["all", t("availAll")], ["in", t("availIn")], ["out", t("availOut")]].map(([v, label]) => (
            <button key={v} onClick={() => setAvailability(v)} className={optBtn(availability === v)}>{label}</button>
          ))}
        </div>
      ))}
      <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} className="h-4 w-4 accent-[#8a3b1d]" />
        {t("onSaleOnly")}
      </label>
      {chips.length > 0 && (
        <button onClick={clearAll} className="mt-4 flex items-center gap-1 text-sm font-semibold text-[#8a3b1d] underline underline-offset-4">
          <X size={14} /> {t("clearFilters")}
        </button>
      )}
    </div>
  );

  return (
    <>
      <PageHead eyebrow={t("catalogEyebrow", { brand: settings.brandName })} title={t("collectionTitle")} sub={t("collectionSub")} />
      <section className="mx-auto max-w-[1180px] px-4 pb-16">
        {/* Slim toolbar: category pills + search + sort */}
        <div className="sticky top-[72px] z-30 -mx-4 border-y border-[#291a10]/10 bg-[#f3ead9]/95 px-4 py-3 backdrop-blur">
          <div className="flex items-center gap-2">
            <button onClick={() => setDrawer(true)} className="btn-outline flex shrink-0 items-center gap-2 px-3.5 py-2 text-[13px] lg:hidden">
              <SlidersHorizontal size={15} /> {t("filters")}{chips.length > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-[#8a3b1d] text-[11px] font-bold text-white">{chips.length}</span>}
            </button>
            <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
              {["All", ...groups].map((c) => (
                <button key={c} onClick={() => setCat(c)} className={`${optBtn(cat === c)} shrink-0 whitespace-nowrap`}>
                  {c === "All" ? t("allProducts") : categoryName(lang, c)}
                </button>
              ))}
            </div>
            <label className="relative hidden w-56 shrink-0 md:block">
              <Search size={15} className="absolute left-3 top-2.5 text-[#7d6a58]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchShop")} className="input !py-2 pl-9" />
            </label>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("sortBy")} className="input w-auto shrink-0 !py-2 text-[13px]">
              <option value="featured">{t("sortFeatured")}</option>
              <option value="low">{t("sortLow")}</option>
              <option value="high">{t("sortHigh")}</option>
              <option value="name">{t("sortName")}</option>
              <option value="discount">{t("sortDiscount")}</option>
            </select>
          </div>
          <label className="relative mt-2 block md:hidden">
            <Search size={15} className="absolute left-3 top-2.5 text-[#7d6a58]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchShop")} className="input !py-2 pl-9" />
          </label>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-[150px]">
              <h2 className="flex items-center gap-2 font-serif text-lg"><SlidersHorizontal size={16} className="text-[#a97c46]" /> {t("refine")}</h2>
              {filterBody}
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-[#7d6a58]">{t("showing", { a: list.length, b: active.length })}</p>
              {chips.map((chip) => (
                <button key={chip.label} onClick={chip.clear}
                  className="flex items-center gap-1 rounded-full bg-[#291a10] py-1 pl-3 pr-2 text-[12px] font-semibold text-white transition hover:bg-[#8a3b1d]">
                  {chip.label} <X size={13} />
                </button>
              ))}
              {chips.length > 1 && (
                <button onClick={clearAll} className="text-[12.5px] font-semibold text-[#8a3b1d] underline underline-offset-4">{t("clearFilters")}</button>
              )}
            </div>
            {list.length === 0
              ? <div className="mt-14 text-center text-[#7d6a58]"><p>{t("noMatch")}</p>
                  <button onClick={clearAll} className="btn-dark mt-4 px-6 py-2.5 text-sm uppercase">{t("clearFiltersBtn")}</button></div>
              : <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
          </div>
        </div>
      </section>

      {/* Mobile filter drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="search-overlay absolute inset-0 bg-[#1b100a]/60 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="filter-drawer absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-[#f8f3ea] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#291a10]/10 px-5 py-4">
              <h2 className="flex items-center gap-2 font-serif text-lg"><SlidersHorizontal size={16} className="text-[#a97c46]" /> {t("filters")}</h2>
              <button onClick={() => setDrawer(false)} aria-label={t("close")} className="rounded-full border border-[#291a10]/20 p-1.5"><X size={17} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-4">{filterBody}</div>
            <div className="border-t border-[#291a10]/10 p-4">
              <button onClick={() => setDrawer(false)} className="btn-dark w-full py-3 text-sm uppercase">{t("showResults", { a: list.length })}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
export default function Shop() { return <Suspense><ShopInner /></Suspense>; }
