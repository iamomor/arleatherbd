"use client";
import { useState } from "react";
import { ArrowRight, Camera, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead } from "@/components/ui";

export default function Contact() {
  const { settings, t } = useStore();
  const wa = `https://wa.me/88${settings.phone.replace(/\D/g, "")}`;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const cards = [
    { icon: Phone, title: t("telephoneTitle"), text: t("telephoneText"), link: settings.phone, href: `tel:${settings.phone}` },
    { icon: MessageCircle, title: t("whatsappTitle"), text: t("whatsappText"), link: settings.phone, href: wa },
    { icon: MessageCircle, title: t("messengerTitle"), text: t("messengerText"), link: t("messageUs", { handle: settings.messenger }), href: settings.facebook || "https://m.me/" },
    { icon: Camera, title: t("instagramTitle"), text: t("instagramText", { handle: settings.instagram }), link: settings.instagram, href: "https://instagram.com/" },
    { icon: MapPin, title: t("workshopTitle"), text: settings.address, link: t("getDirections"),
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.brandName + " " + settings.address)}` },
    { icon: Clock, title: t("hoursTitle"), text: settings.hours || t("hoursText"), link: settings.email || t("orderOnline"),
      href: settings.email ? `mailto:${settings.email}` : "/shop" },
  ];
  const send = () => {
    const text = [message, name && `— ${name}`, phone && `(${phone})`].filter(Boolean).join(" ");
    window.open(`${wa}?text=${encodeURIComponent(text)}`, "_blank");
  };
  return (
    <>
      <PageHead eyebrow={t("getInTouch")} title={t("contactTitle")} sub={t("contactSub")} />
      <section className="mx-auto grid max-w-[980px] gap-4 px-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ icon: Icon, title, text, link, href }) => (
          <article key={title} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm transition hover:shadow-md">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#291a10] text-[#e8d5b5]"><Icon size={19} /></span>
            <h2 className="font-serif mt-4 text-xl">{title}</h2>
            <p className="mt-1 text-sm text-[#7d6a58]">{text}</p>
            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4 hover:text-[#a97c46]">
              {link} <ArrowRight size={14} />
            </a>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-[980px] px-4 py-10 pb-16">
        <div className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm">
          <h2 className="font-serif text-2xl">{t("sendMessageTitle")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className="label">{t("yourName")}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" /></div>
            <div><label className="label">{t("yourPhone")}</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input" inputMode="tel" placeholder="01XXXXXXXXX" /></div>
          </div>
          <div className="mt-4"><label className="label">{t("yourMessage")}</label>
            <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="input" placeholder={t("messagePh")} /></div>
          <button onClick={send} className="btn-dark mt-5 px-7 py-3 text-sm uppercase">{t("sendViaWhatsapp")}</button>
        </div>
      </section>
    </>
  );
}
