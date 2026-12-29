import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";
import { demoState } from "@/lib/demo-state";
import { mapPromoRow, promoDiscount } from "@/lib/promo";

export const dynamic = "force-dynamic";

/** Promo preview for checkout. Subtotal is recomputed from the catalog when
 *  items are sent; final validation always happens again at order placement. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const code = String(body?.code || "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Enter a promo code." }, { status: 400 });
  const db = supabaseAdmin();
  let subtotal = Number(body?.subtotal || 0);
  const items: { productId: string; qty: number }[] = Array.isArray(body?.items) ? body.items : [];

  if (!db) {
    const state = demoState();
    if (items.length) {
      subtotal = 0;
      for (const i of items) {
        const p = state.products.find((x) => x.id === i.productId && x.active);
        if (p) subtotal += p.price * Math.max(1, Number(i.qty) || 1);
      }
    }
    const promo = state.promos.find((p) => p.code === code);
    const { discount, error } = promoDiscount(promo, subtotal);
    if (error) return NextResponse.json({ error }, { status: 400 });
    return NextResponse.json({ code, discount, subtotal });
  }
  if (items.length) {
    const { data } = await db.from("products").select("id, price").in("id", items.map((i) => i.productId)).eq("active", true);
    const priceOf = new Map((data || []).map((p) => [p.id, Number(p.price)]));
    subtotal = items.reduce((a, i) => a + (priceOf.get(i.productId) || 0) * Math.max(1, Number(i.qty) || 1), 0);
  }
  const { data: row } = await db.from("promo_codes").select("*").eq("code", code).maybeSingle();
  const { discount, error } = promoDiscount(row ? mapPromoRow(row) : undefined, subtotal);
  if (error) return NextResponse.json({ error }, { status: 400 });
  return NextResponse.json({ code, discount, subtotal });
}
