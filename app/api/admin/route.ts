import { NextResponse } from "next/server";
import { getActor } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase-server";
import { demoState } from "@/lib/demo-state";
import { productSchema, promoSchema } from "@/lib/validation";
import { mapPromoRow } from "@/lib/promo";
import type { PromoCode } from "@/lib/types";
import { slugify, type Product } from "@/lib/types";
import { z } from "zod";

export const dynamic = "force-dynamic";

const categorySchema = z.object({
  id: z.string().optional(), name: z.string().min(1), slug: z.string().min(1),
  description: z.string().default(""), group: z.string().optional(),
});

/** Admin mutations. Every action re-checks the admin actor server-side.
 *  Demo mode (no Supabase): mutates in-memory demo state so the full workflow
 *  is testable via API. Live mode: writes via service role. */
export async function GET() {
  const actor = await getActor();
  if (!actor.isAdmin) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const db = supabaseAdmin();
  if (!db) return NextResponse.json({ live: false, promos: demoState().promos });
  const { data, error } = await db.from("promo_codes").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ live: true, promos: (data || []).map(mapPromoRow) });
}

export async function POST(req: Request) {
  const actor = await getActor();
  if (!actor.isAdmin) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const body = await req.json().catch(() => null);
  const action = body?.action as string;
  const db = supabaseAdmin();

  if (!db) {
    const state = demoState();
    try {
      if (action === "saveProduct") {
        const p = productSchema.parse(body.product);
        const id = p.id || slugify(p.name);
        const images = [...new Set([p.imageUrl, ...(p.images || [])].filter((u): u is string => Boolean(u)))];
        const saved: Product = { ...p, id, comparePrice: p.comparePrice ?? null, imageUrl: images[0] || null, images };
        const idx = state.products.findIndex((x) => x.id === id);
        if (idx >= 0) state.products[idx] = saved; else state.products.unshift(saved);
        return NextResponse.json({ ok: true, demo: true, id, product: saved });
      }
      if (action === "deleteProduct") {
        state.products = state.products.filter((x) => x.id !== body.id);
        return NextResponse.json({ ok: true, demo: true });
      }
      if (action === "saveCategory") {
        const c = categorySchema.parse(body.category);
        const id = c.id || `cat-${c.slug}`;
        const saved = { ...c, id, group: c.group || c.name };
        const idx = state.categories.findIndex((x) => x.id === id);
        if (idx >= 0) state.categories[idx] = saved; else state.categories.push(saved);
        return NextResponse.json({ ok: true, demo: true, id, category: saved });
      }
      if (action === "deleteCategory") {
        state.categories = state.categories.filter((x) => x.id !== body.id);
        return NextResponse.json({ ok: true, demo: true });
      }
      if (action === "orderStatus") {
        const s = z.object({ id: z.string(), status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]) }).parse(body);
        const o = state.orders.find((x) => x.id === s.id || x.number === s.id);
        if (!o) return NextResponse.json({ error: "Order not found" }, { status: 404 });
        o.status = s.status;
        return NextResponse.json({ ok: true, demo: true, order: o });
      }
      if (action === "saveSettings") {
        state.settings = { ...state.settings, ...(body.settings || {}) };
        return NextResponse.json({ ok: true, demo: true, settings: state.settings });
      }
      if (action === "savePromo") {
        const p = promoSchema.parse(body.promo);
        if (state.promos.some((x) => x.code === p.code && x.id !== p.id))
          return NextResponse.json({ error: "A promo with this code already exists." }, { status: 409 });
        const existing = state.promos.find((x) => x.id === p.id);
        const saved: PromoCode = {
          id: p.id || `promo-${p.code.toLowerCase()}`, code: p.code, type: p.type, value: p.value,
          minOrder: p.minOrder, maxDiscount: p.maxDiscount ?? null, active: p.active,
          expiresAt: p.expiresAt || null, usageLimit: p.usageLimit ?? null,
          usedCount: existing ? existing.usedCount : p.usedCount,
        };
        const idx = state.promos.findIndex((x) => x.id === saved.id);
        if (idx >= 0) state.promos[idx] = saved; else state.promos.unshift(saved);
        return NextResponse.json({ ok: true, demo: true, id: saved.id, promo: saved });
      }
      if (action === "deletePromo") {
        state.promos = state.promos.filter((x) => x.id !== body.id);
        return NextResponse.json({ ok: true, demo: true });
      }
      if (action === "markNotificationsRead") {
        const ids: string[] | undefined = body.ids;
        for (const n of state.notifications) if (!ids || ids.includes(n.id)) n.read = true;
        return NextResponse.json({ ok: true, demo: true, unread: state.notifications.filter((n) => !n.read).length });
      }
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "Admin action failed" }, { status: 400 });
    }
  }

  try {
    if (action === "saveProduct") {
      const p = productSchema.parse(body.product);
      const row = {
        slug: p.slug, name: p.name, category: p.category, price: p.price,
        compare_price: p.comparePrice ?? null, colour: p.colour, colour_hex: p.colourHex,
        description: p.description, details: p.details,
        image_url: [...new Set([p.imageUrl, ...(p.images || [])].filter(Boolean))][0] || null,
        featured: p.featured, active: p.active,
      };
      const isUuid = p.id && /^[0-9a-f-]{36}$/i.test(p.id);
      const { data, error } = isUuid
        ? await db.from("products").update(row).eq("id", p.id!).select("id").single()
        : await db.from("products").insert(row).select("id").single();
      if (error) throw error;
      await db.from("product_variants").delete().eq("product_id", data.id);
      const { error: ve } = await db.from("product_variants").insert(
        p.variants.map((v) => ({ product_id: data.id, size: String(v.size), colour: v.colour, colour_hex: v.colourHex || p.colourHex, stock: v.stock })),
      );
      if (ve) throw ve;
      const images = [...new Set([p.imageUrl, ...(p.images || [])].filter((u): u is string => Boolean(u)))];
      await db.from("product_images").delete().eq("product_id", data.id);
      if (images.length) {
        const { error: ie } = await db.from("product_images").insert(
          images.map((url, i) => ({ product_id: data.id, url, sort_order: i })),
        );
        if (ie) throw ie;
      }
      return NextResponse.json({ ok: true, id: data.id });
    }
    if (action === "deleteProduct") {
      const { error } = await db.from("products").delete().eq("id", body.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (action === "saveCategory") {
      const c = categorySchema.parse(body.category);
      const isUuid = c.id && /^[0-9a-f-]{36}$/i.test(c.id);
      const row = { name: c.name, slug: c.slug, description: c.description, category_group: c.group || c.name };
      const { error } = isUuid
        ? await db.from("categories").update(row).eq("id", c.id!)
        : await db.from("categories").insert(row);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (action === "deleteCategory") {
      const { error } = await db.from("categories").delete().eq("id", body.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (action === "orderStatus") {
      const s = z.object({ id: z.string(), status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]) }).parse(body);
      const { error } = await db.from("orders").update({ status: s.status }).eq("id", s.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (action === "saveSettings") {
      const entries = Object.entries(body.settings || {}).map(([key, value]) => ({ key, value }));
      const { error } = await db.from("site_settings").upsert(entries, { onConflict: "key" });
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (action === "savePromo") {
      const p = promoSchema.parse(body.promo);
      const row = {
        code: p.code, type: p.type, value: p.value, min_order: p.minOrder,
        max_discount: p.maxDiscount ?? null, active: p.active,
        expires_at: p.expiresAt || null, usage_limit: p.usageLimit ?? null,
      };
      const isUuid = p.id && /^[0-9a-f-]{36}$/i.test(p.id);
      const { data, error } = isUuid
        ? await db.from("promo_codes").update(row).eq("id", p.id!).select("id").single()
        : await db.from("promo_codes").insert(row).select("id").single();
      if (error) throw error;
      return NextResponse.json({ ok: true, id: data.id });
    }
    if (action === "deletePromo") {
      const { error } = await db.from("promo_codes").delete().eq("id", body.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (action === "markNotificationsRead") {
      const ids: string[] | undefined = body.ids;
      let q = db.from("admin_notifications").update({ read: true }).eq("read", false);
      if (ids?.length) q = db.from("admin_notifications").update({ read: true }).in("id", ids);
      const { error } = await q;
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Admin action failed" }, { status: 500 });
  }
}
