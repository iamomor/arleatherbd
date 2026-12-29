"use client";
import { useState } from "react";
import { PageHead, OrderTimeline, orderAddressLine } from "@/components/ui";
import { money, type Order } from "@/lib/types";
import { useStore } from "@/components/store";
import { StatusBadge } from "@/components/ui";
import { colourName } from "@/lib/i18n";

export default function TrackOrder() {
  const { t, lang } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setOrder(null); setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: String(f.get("number") || ""), phone: String(f.get("phone") || "") }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || t("couldNotFind"));
      setOrder(d.order);
    } catch (err) { setError(err instanceof Error ? err.message : t("somethingWrong")); }
    setBusy(false);
  }

  return (
    <>
      <PageHead eyebrow={t("trackEyebrow")} title={t("trackTitle")} sub={t("trackSub")} />
      <section className="mx-auto max-w-2xl px-4 pb-16">
        <form onSubmit={submit} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">{t("orderNumber")}</label>
              <input name="number" required className="input uppercase" placeholder="SS-XXXXXX" /></div>
            <div><label className="label">{t("phoneNumber")}</label>
              <input name="phone" required className="input" placeholder="01XXXXXXXXX" inputMode="tel" /></div>
          </div>
          {error && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-900">{error}</p>}
          <button disabled={busy} className="btn-dark mt-5 w-full py-3.5 text-sm uppercase disabled:opacity-50">
            {busy ? t("checking") : t("trackOrder")}</button>
        </form>

        {order && (
          <article className="mt-6 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 fade-up">
            <div className="flex flex-wrap justify-between gap-2">
              <b className="font-serif text-xl">{order.number}</b>
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-1 text-xs text-[#7d6a58]">{new Date(order.createdAt).toLocaleString()} · {order.payment}</p>
            <OrderTimeline status={order.status} />
            <div className="mt-5 border-t border-[#291a10]/10 pt-3">
              {order.items.map((i, idx) => (
                <p key={idx} className="mt-1 flex justify-between text-sm">
                  <span>{i.name} · {t("sizeWord")} {i.size} · {colourName(lang, i.colour)} × {i.qty}</span><span>{money(i.price * i.qty)}</span></p>
              ))}
              <p className="mt-3 flex justify-between text-sm"><span>{t("subtotal")}</span><span>{money(order.subtotal)}</span></p>
              {Boolean(order.discount) && <p className="mt-1 flex justify-between text-sm font-semibold text-[#5a6b2a]">
                <span>{t("promoWord")}{order.promoCode ? ` (${order.promoCode})` : ""}</span><span>−{money(order.discount || 0)}</span></p>}
              <p className="mt-1 flex justify-between text-sm"><span>{t("deliveryWord")}</span><span>{money(order.delivery)}</span></p>
              <p className="mt-2 flex justify-between border-t border-[#291a10]/10 pt-2 font-bold">
                <span>{t("totalPayOnDelivery")}</span><span>{money(order.total)}</span></p>
            </div>
            <p className="mt-4 text-sm"><b>{order.customerName}</b> · {order.phone}</p>
            <p className="text-sm text-[#7d6a58]">{orderAddressLine(order)}</p>
          </article>
        )}
      </section>
    </>
  );
}
