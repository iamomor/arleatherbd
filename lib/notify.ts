import "server-only";
import type { Order } from "./types";

/** Admin order alerts. Both channels are optional and fire-and-forget:
 *  failures are logged and never block the customer's order.
 *  Email: Resend API (RESEND_API_KEY + ADMIN_NOTIFICATION_EMAIL or the
 *  notification email saved in Admin → Content & Settings).
 *  Webhook: ORDER_WEBHOOK_URL receives JSON {text, order} — works with
 *  Discord/Slack incoming webhooks and custom endpoints (e.g. Telegram bot relay). */
async function postJson(url: string, body: unknown, headers: Record<string, string> = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!r.ok) console.error("[notify] POST", url.split("?")[0], "failed", r.status);
    return r.ok;
  } catch (e) {
    console.error("[notify] POST failed", e instanceof Error ? e.message : e);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function notifyAdminOrder(order: Order, settingsEmail?: string) {
  const lines = order.items.map((i) => `• ${i.name} · Size ${i.size} · ${i.colour} × ${i.qty} — ৳${(i.price * i.qty).toLocaleString("en-IN")}`);
  const text = [
    `🛎️ New Salma Signature order ${order.number}`,
    `${order.customerName} · ${order.phone}${order.altPhone ? ` / alt ${order.altPhone}` : ""}${order.email ? ` · ${order.email}` : ""}`,
    `${order.address}${order.area ? `, ${order.area}` : ""}, ${order.district}${order.division ? `, ${order.division} Division` : ""}${order.postcode ? ` — ${order.postcode}` : ""}`,
    ...(order.notes ? [`Notes: ${order.notes}`] : []),
    ...lines,
    `Subtotal ৳${order.subtotal.toLocaleString("en-IN")}${order.discount ? ` − Promo ${order.promoCode || ""} ৳${order.discount.toLocaleString("en-IN")}` : ""} + Delivery ৳${order.delivery.toLocaleString("en-IN")} = Total ৳${order.total.toLocaleString("en-IN")} (${order.payment})`,
    `Source: ${order.source}. Open /admin/orders to confirm.`,
  ].join("\n");

  const jobs: Promise<boolean>[] = [];
  // Several admins: comma-separated emails in ADMIN_NOTIFICATION_EMAIL
  // and/or the Admin → Settings notification field; all of them get the alert.
  const recipients = [...new Set(
    `${process.env.ADMIN_NOTIFICATION_EMAIL || ""},${settingsEmail || ""}`
      .split(",").map((s) => s.trim().toLowerCase()).filter((s) => s.includes("@")),
  )];
  if (process.env.RESEND_API_KEY && recipients.length) {
    jobs.push(postJson("https://api.resend.com/emails", {
      from: process.env.RESEND_FROM_EMAIL || "Salma Signature <onboarding@resend.dev>",
      to: recipients,
      subject: `New order ${order.number} — ৳${order.total.toLocaleString("en-IN")} COD`,
      text,
    }, { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }));
  }
  if (process.env.ORDER_WEBHOOK_URL) {
    jobs.push(postJson(process.env.ORDER_WEBHOOK_URL, {
      text, content: text,
      order: { number: order.number, total: order.total, discount: order.discount || 0, promoCode: order.promoCode || null, customerName: order.customerName, phone: order.phone, altPhone: order.altPhone || null, email: order.email || null, division: order.division || null, district: order.district, area: order.area || null, address: order.address, postcode: order.postcode || null, notes: order.notes || null, items: order.items },
    }));
  }
  if (jobs.length) await Promise.allSettled(jobs);
}
