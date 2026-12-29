"use client";
import { useState } from "react";
import { AdminShell, adminAction } from "@/components/admin";
import { useStore } from "@/components/store";
import type { Settings } from "@/lib/types";

export default function AdminSettings() {
  const { settings, setSettings } = useStore();
  const [form, setForm] = useState<Settings>(settings);
  const [msg, setMsg] = useState("");
  const field = (label: string, key: keyof Settings, area = false) => (
    <div key={key}><label className="label">{label}</label>
      {area
        ? <textarea rows={3} value={String(form[key])} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input" />
        : <input value={String(form[key])} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input" />}
    </div>
  );
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const next = { ...form, deliveryInside: Number(form.deliveryInside) || 0, deliveryOutside: Number(form.deliveryOutside) || 0 };
    try {
      const d = await adminAction({ action: "saveSettings", settings: next });
      setSettings(next); setMsg(d.demo ? "Saved in demo mode (this browser)." : "Saved to Supabase — storefront updated.");
    } catch (err) { setMsg(err instanceof Error ? err.message : "Save failed"); }
  }
  return (
    <AdminShell>
      <h1 className="font-serif text-3xl">Content & Settings</h1>
      <p className="mt-1 text-sm text-[#7d6a58]">Everything here is editable without code — brand, contact, hero, story, delivery charges.</p>
      {msg && <p className="mt-3 rounded bg-[#f8ecd4] px-3 py-2 text-sm">{msg}</p>}
      <form onSubmit={save} className="mt-5 grid gap-4 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5 sm:grid-cols-2">
        {field("Brand Name", "brandName")}
        {field("Tagline", "tagline")}
        {field("Phone", "phone")}
        {field("Instagram", "instagram")}
        {field("Messenger", "messenger")}
        {field("Facebook Page URL", "facebook")}
        {field("Contact Email", "email")}
        {field("Opening Hours", "hours")}
        {field("Workshop Address", "address")}
        {field("Hero Eyebrow", "heroEyebrow")}
        {field("Hero Title Line 1", "heroTitle1")}
        {field("Hero Title Line 2 (italic gold)", "heroTitle2")}
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Delivery Inside Dhaka (৳)</label>
            <input type="number" min={0} value={form.deliveryInside} onChange={(e) => setForm({ ...form, deliveryInside: Number(e.target.value) })} className="input" /></div>
          <div><label className="label">Delivery Outside (৳)</label>
            <input type="number" min={0} value={form.deliveryOutside} onChange={(e) => setForm({ ...form, deliveryOutside: Number(e.target.value) })} className="input" /></div>
        </div>
        <div className="sm:col-span-2">{field("Hero Paragraph", "heroText", true)}</div>
        <div className="sm:col-span-2">{field("Story Quote", "story", true)}</div>
        <div className="sm:col-span-2">{field("About Text", "aboutText", true)}</div>

        <div className="border-t border-[#291a10]/10 pt-4 sm:col-span-2">
          <h2 className="font-serif text-xl">Order Notifications</h2>
          <p className="mt-1 text-sm text-[#7d6a58]">New orders ring the bell in this panel. For email alerts, set RESEND_API_KEY in Vercel and put the admin emails here, comma-separated for several admins (or ADMIN_NOTIFICATION_EMAIL env). Webhook alerts use ORDER_WEBHOOK_URL. See README.</p>
        </div>
        {field("Admin Notification Emails (comma-separated)", "notificationEmail")}
        <div />

        <div className="border-t border-[#291a10]/10 pt-4 sm:col-span-2">
          <h2 className="font-serif text-xl">Homepage Sale Poster</h2>
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.saleActive} onChange={(e) => setForm({ ...form, saleActive: e.target.checked })} />
            Show sale poster on homepage
          </label>
        </div>
        {field("Sale Eyebrow", "saleEyebrow")}
        {field("Sale Title", "saleTitle")}
        <div className="sm:col-span-2">{field("Sale Subtitle", "saleSubtitle", true)}</div>
        {field("Discount Text (circle badge)", "saleDiscountText")}
        {field("Button Label", "saleButtonLabel")}
        {field("Button Link", "saleButtonLink")}
        {field("Poster Image URL (optional)", "saleImageUrl")}
        <div>
          <label className="label">Poster Background Colour</label>
          <div className="flex items-center gap-3">
            <input type="color" value={form.saleBgColour || "#291a10"} onChange={(e) => setForm({ ...form, saleBgColour: e.target.value })} className="h-[42px] w-14 rounded border border-[#291a10]/25 bg-white" />
            <input value={form.saleBgColour} onChange={(e) => setForm({ ...form, saleBgColour: e.target.value })} className="input" />
          </div>
        </div>
        <div className="border-t border-[#291a10]/10 pt-4 sm:col-span-2">
          <h2 className="font-serif text-xl">Announcement Bar</h2>
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.announcementActive} onChange={(e) => setForm({ ...form, announcementActive: e.target.checked })} />
            Show rotating announcement bar at the very top
          </label>
          <p className="mt-1 text-sm text-[#7d6a58]">One message per line — they rotate every few seconds.</p>
        </div>
        <div className="sm:col-span-2">{field("Announcement Messages (English, one per line)", "announcementMessages", true)}</div>
        <div className="sm:col-span-2">{field("Announcement Messages (Bangla, one per line)", "announcementMessagesBn", true)}</div>

        <div className="border-t border-[#291a10]/10 pt-4 sm:col-span-2">
          <h2 className="font-serif text-xl">Landing Promo Popup</h2>
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.popupActive} onChange={(e) => setForm({ ...form, popupActive: e.target.checked })} />
            Show promo poster popup (once per day per visitor, never on admin/checkout)
          </label>
        </div>
        {field("Popup Title", "popupTitle")}
        {field("Popup Title (Bangla)", "popupTitleBn")}
        <div className="sm:col-span-2">{field("Popup Subtitle", "popupSubtitle", true)}</div>
        <div className="sm:col-span-2">{field("Popup Subtitle (Bangla)", "popupSubtitleBn", true)}</div>
        {field("Popup Discount Text", "popupDiscountText")}
        {field("Popup Image URL (optional)", "popupImageUrl")}
        {field("Popup Button Label", "popupButtonLabel")}
        {field("Popup Button Link", "popupButtonLink")}

        <div className="border-t border-[#291a10]/10 pt-4 sm:col-span-2">
          <h2 className="font-serif text-xl">Policy Pages</h2>
          <p className="mt-1 text-sm text-[#7d6a58]">Leave blank to use the built-in English/Bangla text. Fill a box to override that page (paragraphs separated by a blank line). {"{brand}"}, {"{phone}"}, {"{inside}"}, {"{outside}"} are filled automatically.</p>
        </div>
        <div className="sm:col-span-2">{field("Terms & Conditions override (/terms)", "termsText", true)}</div>
        <div className="sm:col-span-2">{field("Privacy Policy override (/privacy)", "privacyText", true)}</div>
        <div className="sm:col-span-2">{field("Return & Exchange override (/refund)", "refundText", true)}</div>
        <div className="sm:col-span-2">{field("Delivery Info override (/delivery)", "deliveryText", true)}</div>
        <button className="btn-dark px-8 py-3 text-sm uppercase sm:col-span-2">Save Settings</button>
      </form>
    </AdminShell>
  );
}
