import { NextResponse } from "next/server";
import { getActor } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase-server";
import { demoState } from "@/lib/demo-state";

export const dynamic = "force-dynamic";

/** Admin-only notification list (bell). Demo: in-memory; live: admin_notifications table. */
export async function GET() {
  const actor = await getActor();
  if (!actor.isAdmin) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const db = supabaseAdmin();
  if (!db) {
    const notifications = demoState().notifications;
    return NextResponse.json({ live: false, notifications, unread: notifications.filter((n) => !n.read).length });
  }
  const { data, error } = await db.from("admin_notifications").select("*").order("created_at", { ascending: false }).limit(50);
  if (error) return NextResponse.json({ live: true, notifications: [], unread: 0, warning: error.message });
  const notifications = (data || []).map((n) => ({
    id: n.id, orderId: n.order_id, orderNumber: n.order_number, title: n.title,
    message: n.message, read: n.read, createdAt: n.created_at,
  }));
  return NextResponse.json({ live: true, notifications, unread: notifications.filter((n) => !n.read).length });
}
