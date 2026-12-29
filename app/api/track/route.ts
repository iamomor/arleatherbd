import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";
import { demoState } from "@/lib/demo-state";
import { normalizePhone } from "@/lib/promo";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Public order tracking: order number + the phone used at checkout.
 *  Phone must match the order exactly (normalized) — no other order leaks. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const number = String(body?.number || "").trim().toUpperCase();
  const phone = normalizePhone(String(body?.phone || ""));
  if (!number || phone.length < 11)
    return NextResponse.json({ error: "Enter your order number and phone number." }, { status: 400 });
  const notFound = NextResponse.json(
    { error: "No order found for this order number and phone. Check both and try again." }, { status: 404 });

  const db = supabaseAdmin();
  if (!db) {
    const o = demoState().orders.find((x) => x.number.toUpperCase() === number);
    if (!o || normalizePhone(o.phone) !== phone) return notFound;
    const { clerkUserId: _omit, ...safe } = o;
    return NextResponse.json({ order: safe });
  }
  const { data: o } = await db.from("orders").select("*, order_items(*)").eq("number", number).maybeSingle();
  if (!o || normalizePhone(String(o.phone)) !== phone) return notFound;
  const order: Omit<Order, "clerkUserId"> = {
    id: o.id, number: o.number, customerName: o.customer_name, phone: o.phone,
    altPhone: o.alt_phone || undefined, email: o.email || undefined,
    division: o.division || undefined, district: o.district, area: o.area || undefined,
    address: o.address, postcode: o.postcode || undefined, notes: o.notes || undefined,
    payment: o.payment,
    items: (o.order_items || []).map((i: Record<string, unknown>) => ({
      productId: String(i.product_id || ""), name: String(i.product_name), size: String(i.size),
      colour: String(i.colour), qty: Number(i.qty), price: Number(i.price),
    })),
    subtotal: Number(o.subtotal), discount: Number(o.discount ?? 0),
    promoCode: o.promo_code || undefined,
    delivery: Number(o.delivery), total: Number(o.total),
    status: o.status, createdAt: o.created_at, source: o.source,
  };
  return NextResponse.json({ order });
}
