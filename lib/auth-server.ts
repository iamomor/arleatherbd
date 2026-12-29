import "server-only";
import { clerkConfigured } from "./supabase-server";

export type Actor = { userId: string | null; email: string | null; isAdmin: boolean; demo: boolean };

/** Demo mode (no Clerk keys): admin preview allowed, clearly bannered in UI.
 *  Live mode: admin = Clerk publicMetadata.role === 'admin' OR email in ADMIN_EMAILS. */
export async function getActor(): Promise<Actor> {
  if (!clerkConfigured()) return { userId: null, email: null, isAdmin: true, demo: true };
  try {
    const { auth, currentUser } = await import("@clerk/nextjs/server");
    const { userId } = await auth();
    if (!userId) return { userId: null, email: null, isAdmin: false, demo: false };
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress ?? null;
    const role = (user?.publicMetadata as { role?: string } | undefined)?.role;
    const admins = (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    return { userId, email, isAdmin: role === "admin" || (email ? admins.includes(email.toLowerCase()) : false), demo: false };
  } catch {
    return { userId: null, email: null, isAdmin: false, demo: false };
  }
}
