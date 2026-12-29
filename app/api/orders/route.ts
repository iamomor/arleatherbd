import { NextResponse } from "next/server";
import { orderSchema } from "@/lib/validation";
import { supabaseAdmin } from "@/lib/supabase-server";
import { getActor } from "@/lib/auth-server";
import { demoState, pushNotification } from "@/lib/demo-state";
import { notifyAdminOrder } from "@/lib/notify";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid order" }, { status: 400 });
  }
  const input = parsed.data;
  const actor = await getActor();
  const db = supabaseAdmin();
  const number = "AR-" + Date.now().toString(36).toUpperCase();

  if (!db) {
    // Demo mode: validate + price from server demo catalog, persist in-memory,
    // create admin notification, fire email/webhook if configured.
    const state = demoState();
    let subtotal = 0;
    const items = [];
    for (const item of input.items) {
      const p = state.products.find((x) => x.id === item.productId && x.active);
      if (!p) return NextResponse.json({ error: `Product not available: ${item.name}` }, { status: 409 });
      const v = p.variants.find((x) => String(x.size) === String(item.size));
      if (!v || v.stock < item.qty) return NextResponse.json({ error: `${p.name} size ${item.size} is out of stock.` }, { status: 409 });
      v.stock -= item.qty;
      subtotal += p.price * item.qty;
      items.push({ productId: p.id, name: p.name, size: String(item.size), colour: item.colour, qty: item.qty, price: p.price });
    }
    const delivery = input.district === "Dhaka" ? state.settings.deliveryInside : state.settings.deliveryOutside;
    const order: Order = {
      id: number, number, customerName: input.customerName, phone: input.phone,
      email: input.email || undefined, district: input.district, address: input.address,
      notes: input.notes || undefined, payment: input.payment, items, subtotal, delivery,
      total: subtotal + delivery, status: "pending", clerkUserId: actor.userId,
      createdAt: new Date().toISOString(), source: input.source,
    };
    state.orders.unshift(order);
    const notification = pushNotification(order);
    await notifyAdminOrder(order, state.settings.notificationEmail);
    return NextResponse.json({ id: order.id, number, demo: true, total: order.total, notification });
  }

  // Live mode: settings (delivery + notification email) from DB when present.
  const { data: settingsRows } = await db.from("site_settings").select("*");
  const settingsMap = Object.fromEntries((settingsRows || []).map((r) => [r.key, r.value]));
  const deliveryInside = Number(settingsMap.deliveryInside ?? 70);
  const deliveryOutside = Number(settingsMap.deliveryOutside ?? 130);

  // Prices/stock are re-read from the database inside place_order (transactional).
  const { data, error } = await db.rpc("place_order", {
    p_number: number,
    p_customer_name: input.customerName,
    p_phone: input.phone,
    p_email: input.email || null,
    p_district: input.district,
    p_address: input.address,
    p_notes: input.notes || null,
    p_payment: input.payment,
    p_source: input.source,
    p_clerk_user_id: actor.userId,
    p_delivery_inside: deliveryInside,
    p_delivery_outside: deliveryOutside,
    p_items: input.items.map((i) => ({ product_id: i.productId, size: String(i.size), colour: i.colour, qty: i.qty })),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 409 });

  const { data: saved } = await db.from("orders").select("*, order_items(*)").eq("id", data).single();
  const order: Order = {
    id: data, number, customerName: input.customerName, phone: input.phone,
    email: input.email || undefined, district: input.district, address: input.address,
    notes: input.notes || undefined, payment: input.payment,
    items: (saved?.order_items || []).map((i: Record<string, unknown>) => ({
      productId: String(i.product_id), name: String(i.product_name), size: String(i.size),
      colour: String(i.colour), qty: Number(i.qty), price: Number(i.price),
    })),
    subtotal: Number(saved?.subtotal ?? 0), delivery: Number(saved?.delivery ?? 0),
    total: Number(saved?.total ?? 0), status: "pending", clerkUserId: actor.userId,
    createdAt: saved?.created_at || new Date().toISOString(), source: input.source,
  };
  // In-panel notification row (best effort; table added by migration).
  await db.from("admin_notifications").insert({
    order_id: data, order_number: number,
    title: `New order ${number}`,
    message: `${order.customerName} (${order.phone}) — ৳${order.total.toLocaleString("en-IN")} COD, ${order.district}.`,
  }).then(() => {}, () => {});
  await notifyAdminOrder(order, typeof settingsMap.notificationEmail === "string" ? settingsMap.notificationEmail : "");
  return NextResponse.json({ id: data, number, total: order.total });
}

export async function GET() {
  const actor = await getActor();
  const db = supabaseAdmin();
  if (!db) {
    const state = demoState();
    if (actor.isAdmin) return NextResponse.json({ live: false, orders: state.orders });
    return NextResponse.json({ live: false, orders: actor.userId ? state.orders.filter((o) => o.clerkUserId === actor.userId) : [] });
  }
  let q = db.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(200);
  if (!actor.isAdmin) {
    if (!actor.userId) return NextResponse.json({ live: true, orders: [] });
    q = q.eq("clerk_user_id", actor.userId);
  }
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    live: true,
    orders: (data || []).map((o) => ({
      id: o.id, number: o.number, customerName: o.customer_name, phone: o.phone, email: o.email || undefined,
      district: o.district, address: o.address, notes: o.notes || undefined, payment: o.payment,
      items: (o.order_items || []).map((i: Record<string, unknown>) => ({
        productId: i.product_id, name: i.product_name, size: String(i.size), colour: i.colour, qty: i.qty, price: Number(i.price),
      })),
      subtotal: Number(o.subtotal), delivery: Number(o.delivery), total: Number(o.total),
      status: o.status, clerkUserId: o.clerk_user_id, createdAt: o.created_at, source: o.source,
    })),
  });
}
