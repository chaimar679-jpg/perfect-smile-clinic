import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteAppointment, updateStatus, type Status } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { status?: string };
  const allowed: Status[] = ["pending", "confirmed", "cancelled", "completed"];
  if (!body.status || !allowed.includes(body.status as Status)) {
    return NextResponse.json({ error: "invalid_status" }, { status: 400 });
  }
  const appointment = await updateStatus(Number(id), body.status as Status);
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ appointment });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  await deleteAppointment(Number(id));
  return NextResponse.json({ ok: true });
}
