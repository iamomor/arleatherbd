"use client";
import { ArrowRight, Camera, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStore } from "@/components/store";
import { PageHead } from "@/components/ui";

export default function Contact() {
  const { settings } = useStore();
  const cards = [
    { icon: Phone, title: "Telephone Inquiries", text: "Call our direct line for model availability, custom sizing advice, or order verification.", link: settings.phone, href: `tel:${settings.phone}` },
    { icon: Camera, title: "Instagram", text: `Follow ${settings.instagram} for workshop updates, finished pieces, and lookbooks.`, link: settings.instagram, href: "https://instagram.com/" },
    { icon: MessageCircle, title: "Facebook Messenger", text: "Send direct inquiries or request orders over Facebook Messenger.", link: `Message ${settings.messenger}`, href: "https://m.me/" },
    { icon: MapPin, title: "Workshop Location", text: settings.address, link: "Order anytime online", href: "/shop" },
  ];
  return (
    <>
      <PageHead eyebrow="Get In Touch" title="Contact Our Workshop" sub="Order anytime online or consult directly with our workshop team." />
      <section className="mx-auto grid max-w-[900px] gap-4 px-4 pb-16 md:grid-cols-2">
        {cards.map(({ icon: Icon, title, text, link, href }) => (
          <article key={title} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#291a10] text-[#e8d5b5]"><Icon size={19} /></span>
            <h2 className="font-serif mt-4 text-xl">{title}</h2>
            <p className="mt-1 text-sm text-[#7d6a58]">{text}</p>
            <a href={href} className="mt-4 inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4">{link} <ArrowRight size={14} /></a>
          </article>
        ))}
      </section>
    </>
  );
}
