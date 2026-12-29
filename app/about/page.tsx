"use client";
import { useStore } from "@/components/store";
import { PageHead } from "@/components/ui";
import { processStages } from "@/lib/seed";

export default function About() {
  const { settings, t, lang } = useStore();
  return (
    <>
      <PageHead eyebrow={t("storyEyebrow", { brand: settings.brandName })} title={t("storyTitle")} sub={settings.aboutText} />
      <section className="mx-auto max-w-4xl px-4 pb-10 text-center">
        <blockquote className="font-serif text-2xl italic leading-relaxed md:text-[30px]">“{settings.story}”</blockquote>
      </section>
      <section className="bg-[#241407] py-14 text-[#f6f1ea]">
        <div className="mx-auto max-w-[1180px] px-4">
          <p className="eyebrow text-center">{t("processEyebrow")}</p>
          <h2 className="font-serif mt-2 text-center text-4xl">{t("workshopProcess")}</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {processStages.map((s) => (
              <article key={s.n} className="rounded-lg border border-[#c39a63]/25 bg-[#1b100a] p-5">
                <p className="text-[11px] font-bold tracking-[.2em] text-[#c39a63]">{t("stage", { n: s.n })}</p>
                <h3 className="font-serif mt-8 text-xl">{s.n}. {lang === "bn" ? s.titleBn : s.title}</h3>
                <p className="mt-2 text-[13px] text-[#cbb894]">{lang === "bn" ? s.textBn : s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
