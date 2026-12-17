import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { markAppointmentsRead } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { ids?: number[] };
  await markAppointmentsRead(Array.isArray(body.ids) ? body.ids.map(Number).filter(Boolean) : undefined);
  return NextResponse.json({ ok: true });
}
