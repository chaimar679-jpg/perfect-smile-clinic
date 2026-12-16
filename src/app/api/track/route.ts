import { NextResponse } from "next/server";
import { findAppointment } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const reference = params.get("ref") ?? "";
  const phone = params.get("phone") ?? "";
  if (!reference || !phone) return NextResponse.json({ error: "missing" }, { status: 400 });
  const appointment = await findAppointment(reference, phone);
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ appointment });
}
