import { NextResponse } from "next/server";
import { getActor } from "@/lib/auth-server";
export const dynamic = "force-dynamic";
export async function GET() {
  const a = await getActor();
  return NextResponse.json({ userId: a.userId, email: a.email, isAdmin: a.isAdmin, demo: a.demo });
}
