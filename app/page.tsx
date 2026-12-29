"use client";
import Link from "next/link";
import { ArrowRight, Feather, Footprints, MessageCircle, ShieldCheck } from "lucide-react";
import { useStore } from "@/components/store";
import { ProductCard, ShoeArt } from "@/components/ui";
import { processStages } from "@/lib/seed";
import { money } from "@/lib/types";

export default function Home() {
  const { products, categories, settings, t, lang } = useStore();
  const active = products.filter((p) => p.active);
  const featured = (active.filter((p) => p.featured).length ? active.filter((p) => p.featured) : active).slice(0, 4);
  const hero = featured[0];
  const trust = [
    { icon: ShieldCheck, label: "Genuine Leather" }, { icon: Feather, label: "Lightweight" },
    { icon: ShieldCheck, label: "Durable Sole" }, { icon: Footprints, label: "All-Day Comfort" },
  ];
  const marquee = ["GENUINE LEATHER", "LIGHTWEIGHT", "DURABLE SOLE", "ALL-DAY COMFORT"];
  return (
    <>
      <section className="bg-[radial-gradient(circle_at_75%_30%,#4a2c14,#291a10_55%,#1b100a)] text-[#f6f1ea]">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-4 py-16 lg:grid-cols-[1.15fr_.85fr] lg:py-20">
          <div className="fade-up">
            <p className="eyebrow">{settings.heroEyebrow}</p>
            <h1 className="font-serif mt-5 text-5xl leading-[1.08] md:text-6xl">
              {lang === "bn" ? "যত্নে তৈরি।" : settings.heroTitle1}<br />
              <em className="text-[#c39a63]">{lang === "bn" ? "নেতৃত্বের জন্য ডিজাইন।" : settings.heroTitle2}</em>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#e3d3b8]">{settings.heroText}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className="flex items-center gap-2 rounded-md bg-[#f6f1ea] px-6 py-3.5 text-[13px] font-bold tracking-wider text-[#291a10]">{t("explore")} <ArrowRight size={15} /></Link>
              <a href="https://m.me/" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-md border border-[#c39a63]/60 px-6 py-3.5 text-[13px] font-bold tracking-wider"><MessageCircle size={15} /> {t("messenger")}</a>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
              {trust.map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center gap-2 text-[13px] text-[#e3d3b8]"><Icon size={16} className="text-[#c39a63]" />{label}</span>
              ))}
            </div>
          </div>
          {hero && (
            <Link href={`/product/${hero.slug}`} className="fade-up block rounded-xl border border-[#c39a63]/30 bg-[#241407]/80 p-5 shadow-2xl">
              <span className="rounded border border-[#c39a63]/40 px-2 py-1 text-[10px] font-bold tracking-[.18em] text-[#c39a63]">FEATURED SILHOUETTE</span>
              <div className="flex h-64 items-center justify-center"><ShoeArt className="w-4/5" /></div>
              <div className="flex items-end justify-between border-t border-white/10 pt-4">
                <div><p className="text-[10px] font-bold tracking-[.18em] text-[#c39a63]">{hero.category.toUpperCase()} • {hero.colour.toUpperCase()} FINISH</p>
                <p className="font-serif mt-1 text-xl">{hero.name}</p></div>
                <span className="text-right"><span className="block text-[9px] tracking-[.18em] text-[#c39a63]">DEMO</span><span className="font-serif text-xl text-[#c39a63]">{money(hero.price)}</span></span>
              </div>
            </Link>
          )}
        </div>
        <div className="overflow-hidden border-y border-[#c39a63]/25 bg-[#1b100a] py-3">
          <div className="marquee-track flex w-max gap-10 whitespace-nowrap text-[12px] font-bold tracking-[.28em] text-[#e3d3b8]">
            {[...marquee, ...marquee, ...marquee, ...marquee].map((m, i) => <span key={i}>{m} <span className="ml-10 text-[#c39a63]">◆</span></span>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Curated Silhouettes</p><h2 className="font-serif mt-2 text-4xl">Curated Silhouettes</h2></div>
          <p className="max-w-sm text-sm text-[#7d6a58]">Handcrafted leather for everyone — men's and women's shoes, bags, belts, wallets and accessories.</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[...new Map(categories.map((c) => [c.group || c.name, c])).values()].map((c) => {
            const group = c.group || c.name;
            const count = active.filter((p) => p.category === group || categories.find((x) => x.name === p.category)?.group === group).length;
            return (
            <Link key={group} href={`/shop?cat=${encodeURIComponent(group)}`} className="group rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5 shadow-sm transition hover:shadow-md">
              <div className="flex items-center justify-between text-[11px] font-bold tracking-[.16em] text-[#a97c46]">
                <span>{count} DESIGNS</span><ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </div>
              <h3 className="font-serif mt-14 text-2xl">{group}</h3>
              <p className="mt-1 text-[13px] text-[#7d6a58]">{categories.find((x) => x.name === group)?.description || c.description}</p>
            </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 pb-16">
        <p className="eyebrow text-center">Handpicked</p>
        <h2 className="font-serif mt-2 text-center text-4xl">{t("featured")}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div className="mt-8 text-center"><Link href="/shop" className="btn-dark inline-block px-8 py-3 text-[13px] uppercase">View Full Collection</Link></div>
      </section>

      {settings.saleActive && (
        <section className="mx-auto max-w-[1180px] px-4 pb-16">
          <div className="relative overflow-hidden rounded-xl text-[#f6f1ea] shadow-xl"
            style={{ background: settings.saleImageUrl ? undefined : `radial-gradient(circle at 80% 20%, #4a2c14, ${settings.saleBgColour || "#291a10"} 60%, #1b100a)` }}>
            {settings.saleImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.saleImageUrl} alt={settings.saleTitle} className="absolute inset-0 h-full w-full object-cover" />
            )}
            <div className={`relative grid items-center gap-6 px-6 py-12 md:grid-cols-[1.2fr_.8fr] md:px-12 ${settings.saleImageUrl ? "bg-[#1b100a]/70" : ""}`}>
              <div>
                <p className="eyebrow">{settings.saleEyebrow}</p>
                <h2 className="font-serif mt-3 text-4xl leading-tight md:text-5xl">{settings.saleTitle}</h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#e3d3b8]">{settings.saleSubtitle}</p>
                <Link href={settings.saleButtonLink || "/shop?sale=1"}
                  className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#f6f1ea] px-6 py-3.5 text-[13px] font-bold tracking-wider text-[#291a10]">
                  {settings.saleButtonLabel} <ArrowRight size={15} />
                </Link>
              </div>
              <div className="justify-self-start md:justify-self-end">
                <div className="grid h-40 w-40 rotate-6 place-items-center rounded-full border-2 border-dashed border-[#c39a63] bg-[#1b100a]/60 p-4 text-center">
                  <span className="font-serif text-2xl leading-tight text-[#c39a63]">{settings.saleDiscountText}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="bg-[#241407] py-16 text-[#f6f1ea]">
        <div className="mx-auto max-w-[1180px] px-4">
          <p className="eyebrow text-center">Disciplined Making</p>
          <h2 className="font-serif mt-2 text-center text-4xl">The Workshop Process</h2>
          <p className="mt-3 text-center text-sm text-[#cbb894]">Four uncompromising stages of genuine leather shoe construction.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {processStages.map((s) => (
              <article key={s.n} className="rounded-lg border border-[#c39a63]/25 bg-[#1b100a] p-5">
                <div className="flex items-center justify-between text-[11px] font-bold tracking-[.2em] text-[#c39a63]"><span>STAGE {s.n}</span><span className="h-2 w-2 rounded-full bg-[#8a6a3f]" /></div>
                <h3 className="font-serif mt-8 text-xl">{s.n}. {s.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#cbb894]">{s.text}</p>
                <p className="mt-6 border-t border-white/10 pt-3 text-[10px] font-bold tracking-[.18em] text-[#a97c46]">{settings.brandName.toUpperCase()} HAZARIBAGH</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="eyebrow">The {settings.brandName} Story</p>
        <blockquote className="font-serif mt-5 text-2xl italic leading-relaxed md:text-[32px]">“{settings.story}”</blockquote>
        <div className="mx-auto mt-10 grid max-w-xl grid-cols-2 divide-x divide-[#291a10]/15 border-t border-[#291a10]/10 pt-6">
          <div><p className="eyebrow">Workshop Location</p><p className="mt-1 text-sm font-semibold">{settings.address}</p></div>
          <div><p className="eyebrow">Availability</p><p className="mt-1 text-sm font-semibold">Order anytime online</p></div>
        </div>
      </section>
    </>
  );
}
