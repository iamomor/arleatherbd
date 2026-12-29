"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Banknote, Feather, Footprints, MessageCircle, PhoneCall, RefreshCcw, ShieldCheck } from "lucide-react";
import { useStore } from "@/components/store";
import { ProductCard, ProductImage, ShoeArt } from "@/components/ui";
import { processStages } from "@/lib/seed";
import { discountPercent, money } from "@/lib/types";
import { categoryName, colourName } from "@/lib/i18n";

export default function Home() {
  const { products, categories, settings, t, lang } = useStore();
  const active = products.filter((p) => p.active);
  const featured = (active.filter((p) => p.featured).length ? active.filter((p) => p.featured) : active).slice(0, 4);
  const hero = featured[0];
  const trust = [
    { icon: ShieldCheck, label: t("trustGenuine") }, { icon: Feather, label: t("trustLight") },
    { icon: ShieldCheck, label: t("trustSole") }, { icon: Footprints, label: t("trustComfort") },
  ];
  const marquee = [t("trustGenuine").toUpperCase(), t("trustLight").toUpperCase(), t("trustSole").toUpperCase(), t("trustComfort").toUpperCase()];
  const why = [
    { icon: Banknote, title: t("why1Title"), text: t("why1Text") },
    { icon: ShieldCheck, title: t("why2Title"), text: t("why2Text") },
    { icon: RefreshCcw, title: t("why3Title"), text: t("why3Text") },
    { icon: PhoneCall, title: t("why4Title"), text: t("why4Text") },
  ];
  return (
    <>
      <section className="bg-[radial-gradient(circle_at_75%_30%,#4a2c14,#291a10_55%,#1b100a)] text-[#f6f1ea]">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-4 py-16 lg:grid-cols-[1.15fr_.85fr] lg:py-20">
          <div className="fade-up">
            <p className="eyebrow">{settings.heroEyebrow}</p>
            <h1 className="font-serif mt-5 text-5xl leading-[1.08] md:text-6xl">
              {lang === "bn" ? t("heroTitle1Bn") : settings.heroTitle1}<br />
              <em className="text-[#c39a63]">{lang === "bn" ? t("heroTitle2Bn") : settings.heroTitle2}</em>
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
              <span className="rounded border border-[#c39a63]/40 px-2 py-1 text-[10px] font-bold tracking-[.18em] text-[#c39a63]">{t("featuredSilhouette")}</span>
              <div className="flex h-64 items-center justify-center"><ShoeArt className="w-4/5" /></div>
              <div className="flex items-end justify-between border-t border-white/10 pt-4">
                <div><p className="text-[10px] font-bold tracking-[.18em] text-[#c39a63]">{categoryName(lang, hero.category).toUpperCase()} • {colourName(lang, hero.colour).toUpperCase()} {t("finishWord")}</p>
                <p className="font-serif mt-1 text-xl">{hero.name}</p></div>
                <span className="text-right"><span className="font-serif text-xl text-[#c39a63]">{money(hero.price)}</span></span>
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
          <div><p className="eyebrow">{t("curatedEyebrow")}</p><h2 className="font-serif mt-2 text-4xl">{t("curatedTitle")}</h2></div>
          <p className="max-w-sm text-sm text-[#7d6a58]">{t("curatedSub")}</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[...new Map(categories.map((c) => [c.group || c.name, c])).values()].map((c) => {
            const group = c.group || c.name;
            const count = active.filter((p) => p.category === group || categories.find((x) => x.name === p.category)?.group === group).length;
            return (
            <Link key={group} href={`/shop?cat=${encodeURIComponent(group)}`} className="group rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5 shadow-sm transition hover:shadow-md">
              <div className="flex items-center justify-between text-[11px] font-bold tracking-[.16em] text-[#a97c46]">
                <span>{t("designs", { n: count })}</span><ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </div>
              <h3 className="font-serif mt-14 text-2xl">{categoryName(lang, group)}</h3>
              <p className="mt-1 text-[13px] text-[#7d6a58]">{categories.find((x) => x.name === group)?.description || c.description}</p>
            </Link>
            );
          })}
        </div>
      </section>

      <TabbedRails active={active} />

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
          <p className="eyebrow text-center">{t("processEyebrow")}</p>
          <h2 className="font-serif mt-2 text-center text-4xl">{t("processTitle")}</h2>
          <p className="mt-3 text-center text-sm text-[#cbb894]">{t("processSub")}</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {processStages.map((s) => (
              <article key={s.n} className="rounded-lg border border-[#c39a63]/25 bg-[#1b100a] p-5">
                <div className="flex items-center justify-between text-[11px] font-bold tracking-[.2em] text-[#c39a63]"><span>{t("stage", { n: s.n })}</span><span className="h-2 w-2 rounded-full bg-[#8a6a3f]" /></div>
                <h3 className="font-serif mt-8 text-xl">{s.n}. {lang === "bn" ? s.titleBn : s.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#cbb894]">{lang === "bn" ? s.textBn : s.text}</p>
                <p className="mt-6 border-t border-white/10 pt-3 text-[10px] font-bold tracking-[.18em] text-[#a97c46]">{settings.brandName.toUpperCase()} · HAZARIBAGH, ZIGATOLA</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-16">
        <h2 className="font-serif text-center text-4xl">{t("whyTitle")}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {why.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm transition hover:shadow-md">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#291a10] text-[#e8d5b5]"><Icon size={19} /></span>
              <h3 className="font-serif mt-4 text-lg">{title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#7d6a58]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-16 text-center">
        <p className="eyebrow">{t("storyEyebrow", { brand: settings.brandName })}</p>
        <h2 className="font-serif mt-3 text-3xl leading-snug md:text-4xl">{t("shopStoryTitle")}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-[#5d4a36]">{t("shopStoryText")}</p>
        <blockquote className="font-serif mx-auto mt-8 max-w-2xl text-xl italic leading-relaxed text-[#7a5a2e]">“{settings.story}”</blockquote>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-dark px-7 py-3 text-[13px] uppercase">{t("visitShop")}</Link>
          <a href={`tel:${settings.phone}`} className="btn-outline px-7 py-3 text-[13px] font-bold uppercase">{t("callUs", { phone: settings.phone })}</a>
          {settings.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer" className="btn-outline px-7 py-3 text-[13px] font-bold uppercase">Facebook</a>}
        </div>
        <div className="mx-auto mt-10 grid max-w-xl grid-cols-2 divide-x divide-[#291a10]/15 border-t border-[#291a10]/10 pt-6">
          <div><p className="eyebrow">{t("workshopLocation")}</p><p className="mt-1 text-sm font-semibold">{settings.address}</p></div>
          <div><p className="eyebrow">{t("availability")}</p><p className="mt-1 text-sm font-semibold">{settings.hours || t("orderAnytime")}</p></div>
        </div>
      </section>
    </>
  );
}

function TabbedRails({ active }: { active: ReturnType<typeof useStore>["products"] }) {
  const { settings, t } = useStore();
  const [tab, setTab] = useState<"best" | "new" | "sale">("best");
  const rails = {
    best: [...active].sort((a, b) => Number(b.featured) - Number(a.featured) || discountPercent(b) - discountPercent(a)).slice(0, 4),
    new: [...active].slice(-4).reverse(),
    sale: active.filter((p) => discountPercent(p) > 0).sort((a, b) => discountPercent(b) - discountPercent(a)).slice(0, 4),
  };
  const tabs = [
    { key: "best" as const, label: t("bestSellers") },
    { key: "new" as const, label: t("newArrivals") },
    { key: "sale" as const, label: t("onSaleTab") },
  ];
  return (
    <>
      <section className="mx-auto max-w-[1180px] px-4 pb-16">
        <p className="eyebrow text-center">{t("handpicked")}</p>
        <h2 className="font-serif mt-2 text-center text-4xl">{t("featured")}</h2>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {tabs.map((x) => (
            <button key={x.key} onClick={() => setTab(x.key)}
              className={`rounded-full px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide transition ${tab === x.key ? "bg-[#291a10] text-[#f6f1ea]" : "border border-[#291a10]/25 bg-[#fdfaf4] hover:border-[#291a10]"}`}>
              {x.label}
            </button>
          ))}
        </div>
        <div key={tab} className="fade-up mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {rails[tab].map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div className="mt-8 text-center"><Link href="/shop" className="btn-dark inline-block px-8 py-3 text-[13px] uppercase">{t("viewFull")}</Link></div>
      </section>
      {settings.facebook && (
        <section className="mx-auto max-w-[1180px] px-4 pb-16">
          <div className="rounded-xl border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm md:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Facebook · {settings.brandName}</p>
                <h2 className="font-serif mt-2 text-3xl md:text-4xl">{t("followTitle")}</h2>
                <p className="mt-2 max-w-xl text-sm text-[#7d6a58]">{t("followText")}</p>
              </div>
              <a href={settings.facebook} target="_blank" rel="noreferrer" className="btn-dark px-6 py-3 text-[12px] uppercase">{t("visitFacebook")}</a>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {rails.best.map((p) => (
                <a key={p.id} href={settings.facebook} target="_blank" rel="noreferrer" title={p.name}
                  className="group relative overflow-hidden rounded-lg shadow-sm transition hover:shadow-lg [&_img]:transition [&_img]:group-hover:scale-105">
                  <ProductImage p={p} />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1b100a]/85 to-transparent px-3 pb-2.5 pt-8 text-[12px] font-semibold text-[#f6f1ea]">{p.name}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
