"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, FolderTree, LayoutDashboard, Package, Settings as SettingsIcon, ShoppingCart, TicketPercent, Users, X } from "lucide-react";
import { useStore } from "./store";

export async function adminAction(body: Record<string, unknown>) {
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Admin action failed");
  return d;
}

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/promos", label: "Promo Codes", icon: TicketPercent },
  { href: "/admin/settings", label: "Content & Settings", icon: SettingsIcon },
];

export function NotificationBell() {
  const { notifications, setNotifications } = useStore();
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;
  useEffect(() => {
    const load = () => fetch("/api/notifications").then((r) => r.json()).then((d) => {
      if (d.notifications) setNotifications(d.notifications);
    }).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function markAllRead() {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
    try { await adminAction({ action: "markNotificationsRead" }); } catch { /* local state already updated */ }
  }
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Order notifications"
        className="relative grid h-10 w-10 place-items-center rounded-full border border-[#291a10]/20 bg-[#f8f3ea]">
        <Bell size={18} />
        {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#8a3b1d] px-1 text-[11px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[340px] max-w-[90vw] rounded-lg border border-[#291a10]/15 bg-[#f8f3ea] p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg">Order Notifications</h3>
            <button onClick={() => setOpen(false)} aria-label="Close"><X size={16} /></button>
          </div>
          {notifications.length === 0 && <p className="mt-3 text-sm text-[#7d6a58]">No notifications yet. New orders will appear here instantly.</p>}
          <div className="mt-2 max-h-80 overflow-y-auto">
            {notifications.map((n) => (
              <Link key={n.id} href="/admin/orders" onClick={() => setOpen(false)}
                className={`block rounded-md px-3 py-2.5 text-sm ${n.read ? "opacity-60" : "bg-[#f3e3c2] font-medium"}`}>
                <span className="flex items-center gap-2">{!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#8a3b1d]" />}{n.title}</span>
                <span className="mt-0.5 block text-[13px] text-[#5d4a36]">{n.message}</span>
                <span className="text-[11px] text-[#7d6a58]">{new Date(n.createdAt).toLocaleString()}</span>
              </Link>
            ))}
          </div>
          {unread > 0 && <button onClick={markAllRead} className="btn-dark mt-3 w-full py-2.5 text-[12px] uppercase">Mark all read</button>}
        </div>
      )}
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { settings, liveDb, ready } = useStore();
  const [state, setState] = useState<"loading" | "ok" | "denied" | "signin">("loading");
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    fetch("/api/me").then((r) => r.json()).then((d) => {
      setDemo(Boolean(d.demo));
      if (d.isAdmin) setState("ok");
      else if (!d.userId) setState("signin");
      else setState("denied");
    }).catch(() => setState("denied"));
  }, []);
  if (state === "loading") return <p className="py-20 text-center text-[#7d6a58]">Checking admin access…</p>;
  if (state !== "ok") return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-serif text-3xl">Admin access required</h1>
      <p className="mt-3 text-sm text-[#7d6a58]">{state === "signin" ? "Sign in with the admin account to continue." : "Your account does not have the admin role. Ask the owner to set publicMetadata role=admin in Clerk, or add your email to ADMIN_EMAILS."}</p>
      <Link href="/sign-in" className="btn-dark mt-6 inline-block px-8 py-3 text-sm uppercase">Sign In</Link>
    </div>
  );
  return (
    <div className="mx-auto grid max-w-[1180px] gap-6 px-4 py-8 lg:grid-cols-[230px_1fr]">
      <aside className="h-fit rounded-lg bg-[#291a10] p-4 text-[#e8dcc8]">
        <p className="eyebrow">{settings.brandName}</p>
        <h2 className="font-serif mt-1 text-xl text-[#f6f1ea]">Admin Panel</h2>
        <nav className="mt-5 space-y-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className={`flex items-center gap-2 rounded px-3 py-2 text-sm font-medium ${path === href ? "bg-[#b08a4f] text-white" : "hover:bg-white/10"}`}>
              <Icon size={16} />{label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-5 block text-xs underline">← View storefront</Link>
      </aside>
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-[#7d6a58]">Manage products, orders and shop content.</p>
          <NotificationBell />
        </div>
        {ready && (demo || !liveDb) && (
          <p className="mb-4 rounded-md border border-[#b08a4f]/50 bg-[#f8ecd4] px-4 py-2.5 text-[13px]">
            <b>Demo mode:</b> {demo ? "Clerk not configured — admin preview open. " : ""}{!liveDb ? "Supabase not connected — edits save in this browser only." : ""}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
