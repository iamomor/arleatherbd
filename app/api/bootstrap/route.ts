import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";
import { seedSettings } from "@/lib/seed";
import { demoState } from "@/lib/demo-state";
import { getActor } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAdmin();
  const actor = await getActor();
  if (!db) {
    const state = demoState();
    return NextResponse.json({
      live: false,
      products: state.products,
      categories: state.categories,
      settings: state.settings,
      // Orders/notifications only for admin actor (demo actor counts as admin preview).
      ...(actor.isAdmin ? { orders: state.orders, notifications: state.notifications } : {}),
    });
  }
  try {
    const [{ data: products }, { data: variants }, { data: images }, { data: categories }, { data: settingsRows }] = await Promise.all([
      db.from("products").select("*").order("created_at"),
      db.from("product_variants").select("*"),
      db.from("product_images").select("*").order("sort_order"),
      db.from("categories").select("*").order("name"),
      db.from("site_settings").select("*"),
    ]);
    if (!products) return NextResponse.json({ live: false });
    const settings = { ...seedSettings };
    for (const r of settingsRows || []) {
      const k = r.key as keyof typeof settings;
      if (k in settings) (settings as Record<string, unknown>)[k] = r.value;
    }
    return NextResponse.json({
      live: true,
      categories: (categories || []).map((c) => ({
        id: c.id, name: c.name, slug: c.slug, description: c.description || "",
        group: c.category_group || c.name,
      })),
      settings,
      products: products.map((p) => ({
        id: p.id, slug: p.slug, name: p.name, category: p.category, price: Number(p.price),
        comparePrice: p.compare_price ? Number(p.compare_price) : null, colour: p.colour,
        colourHex: p.colour_hex || "#3a2417", description: p.description || "", details: p.details || "",
        imageUrl: p.image_url || null,
        images: [...new Set([p.image_url, ...(images || []).filter((im) => im.product_id === p.id).map((im) => im.url)].filter(Boolean))],
        featured: p.featured, active: p.active,
        variants: (variants || []).filter((v) => v.product_id === p.id)
          .map((v) => ({ id: v.id, size: String(v.size), colour: v.colour, colourHex: v.colour_hex || p.colour_hex || "#3a2417", stock: v.stock })),
      })),
    });
  } catch {
    return NextResponse.json({ live: false });
  }
}
