import "server-only";
import { seedCategories, seedProducts, seedPromos, seedSettings } from "./seed";
import type { AdminNotification, Category, Order, Product, PromoCode, Settings } from "./types";

/** In-memory demo state (no Supabase keys). Lets the full user+admin workflow
 *  run and be QA-tested against the API. Ephemeral per server process —
 *  live mode uses Supabase instead. Never holds secrets. */
type DemoState = {
  products: Product[]; categories: Category[]; settings: Settings;
  orders: Order[]; notifications: AdminNotification[]; promos: PromoCode[];
};
const g = globalThis as unknown as { __arDemo?: DemoState };
export function demoState(): DemoState {
  if (!g.__arDemo) {
    g.__arDemo = {
      products: structuredClone(seedProducts),
      categories: structuredClone(seedCategories),
      settings: structuredClone(seedSettings),
      orders: [],
      notifications: [],
      promos: structuredClone(seedPromos),
    };
  }
  return g.__arDemo;
}
export function pushNotification(order: Order): AdminNotification {
  const n: AdminNotification = {
    id: `ntf-${order.number}`,
    orderId: order.id,
    orderNumber: order.number,
    title: `New order ${order.number}`,
    message: `${order.customerName} (${order.phone}) ordered ${order.items.reduce((a, i) => a + i.qty, 0)} item(s) — ৳${order.total.toLocaleString("en-IN")} COD, ${order.district}.`,
    read: false,
    createdAt: new Date().toISOString(),
  };
  demoState().notifications.unshift(n);
  return n;
}
