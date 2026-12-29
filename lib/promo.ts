import type { PromoCode } from "./types";

/** Shared promo rules — used by the preview endpoint and re-checked
 *  server-side at order placement (demo here, SQL RPC in live mode). */
export function promoDiscount(promo: PromoCode | undefined, subtotal: number):
  { discount: number; error?: string } {
  if (!promo) return { discount: 0, error: "Promo code not found." };
  if (!promo.active) return { discount: 0, error: "This promo code is not active." };
  if (promo.expiresAt && new Date(promo.expiresAt).getTime() < Date.now())
    return { discount: 0, error: "This promo code has expired." };
  if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit)
    return { discount: 0, error: "This promo code has reached its usage limit." };
  if (subtotal < promo.minOrder)
    return { discount: 0, error: `This code needs a minimum order of ৳${promo.minOrder.toLocaleString("en-IN")}.` };
  let discount = promo.type === "percent" ? Math.round((subtotal * promo.value) / 100) : promo.value;
  if (promo.maxDiscount != null) discount = Math.min(discount, promo.maxDiscount);
  discount = Math.min(discount, subtotal);
  if (discount <= 0) return { discount: 0, error: "This promo code gives no discount on this order." };
  return { discount };
}

export const normalizePhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  if (d.startsWith("880")) return "0" + d.slice(3);
  return d;
};

export function mapPromoRow(r: Record<string, unknown>): PromoCode {
  return {
    id: String(r.id), code: String(r.code),
    type: r.type === "fixed" ? "fixed" : "percent",
    value: Number(r.value), minOrder: Number(r.min_order ?? 0),
    maxDiscount: r.max_discount == null ? null : Number(r.max_discount),
    active: Boolean(r.active),
    expiresAt: r.expires_at ? String(r.expires_at) : null,
    usageLimit: r.usage_limit == null ? null : Number(r.usage_limit),
    usedCount: Number(r.used_count ?? 0),
  };
}
