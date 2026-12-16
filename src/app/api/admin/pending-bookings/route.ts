import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/session";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ count: null }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const query = () => session.client.from("booking_requests").select("id", { count: "exact", head: true }).eq("organization_id", session.organizationId).eq("status", "PENDING");
  let result = await query().is("deleted_at", null);
  if (result.error?.code === "42703" || result.error?.code === "PGRST204") result = await query();
  if (result.error) return NextResponse.json({ count: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ count: result.count ?? 0 }, { headers: { "Cache-Control": "no-store" } });
}
