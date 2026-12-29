"use client";
import { useStore } from "./store";
import { PageHead } from "./ui";
import { policyContent, type PolicyKey } from "@/lib/policy";
import { money } from "@/lib/types";
import type { DictKey } from "@/lib/i18n";

const titles: Record<PolicyKey, DictKey> = {
  terms: "terms", privacy: "privacy", refund: "refund", delivery: "deliveryInfo",
};
const overrideKey = {
  terms: "termsText", privacy: "privacyText", refund: "refundText", delivery: "deliveryText",
} as const;

/** Policy page: built-in EN/BN text, admin override from settings wins. */
export default function PolicyPage({ page }: { page: PolicyKey }) {
  const { settings, t, lang } = useStore();
  const fill = (s: string) => s
    .replaceAll("{brand}", settings.brandName)
    .replaceAll("{phone}", settings.phone)
    .replaceAll("{inside}", money(settings.deliveryInside))
    .replaceAll("{outside}", money(settings.deliveryOutside));
  const override = settings[overrideKey[page]]?.trim();
  return (
    <>
      <PageHead eyebrow={settings.brandName} title={t(titles[page])} sub={t("lastUpdated")} />
      <section className="mx-auto max-w-3xl px-4 pb-16">
        <div className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm md:p-8">
          {override
            ? override.split(/\n\s*\n/).map((para, i) => (
                <p key={i} className="mt-4 leading-relaxed text-[#5d4a36] first:mt-0">{fill(para)}</p>
              ))
            : policyContent[page][lang].map((s) => (
                <div key={s.h} className="mt-7 first:mt-0">
                  <h2 className="font-serif text-xl">{s.h}</h2>
                  {s.p.map((para, i) => (
                    <p key={i} className="mt-2 leading-relaxed text-[#5d4a36]">{fill(para)}</p>
                  ))}
                </div>
              ))}
          <p className="mt-8 border-t border-[#291a10]/10 pt-4 text-sm font-semibold">
            {t("questionsCall", { phone: settings.phone })}
          </p>
        </div>
      </section>
    </>
  );
}
