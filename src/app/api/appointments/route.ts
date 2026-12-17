import { NextResponse } from "next/server";
import { allSlots, clinic, schedule } from "@/lib/content";
import { countForSlot, createAppointment, isBlocked, listAppointments, normalizePhone } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { notifyNewBooking } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

function todayString() {
  return new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= todayString();
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const appointments = await listAppointments();
  const unread = appointments.filter((a) => !a.is_read).length;
  return NextResponse.json({ appointments, unread });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const fullName = String(body.full_name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const email = String(body.email ?? "").trim();
  const service = String(body.service ?? "").trim();
  const date = String(body.date ?? "").trim();
  const time = String(body.time ?? "").trim();
  const notes = String(body.notes ?? "").trim().slice(0, 1000);

  if (
    fullName.length < 2 ||
    normalizePhone(phone).length < 9 ||
    !clinic.services.some((s) => s.id === service) ||
    !validDate(date) ||
    !allSlots().includes(time)
  ) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }

  if ((await isBlocked(date, time)) || (await countForSlot(date, time)) >= schedule.capacityPerSlot) {
    return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
  }

  const appointment = await createAppointment({
    full_name: fullName,
    phone: normalizePhone(phone),
    email: email || null,
    service,
    date,
    time,
    notes: notes || null,
  });

  // Automatic WhatsApp notification (independent from booking save).
  // We await with internal retry; booking is already saved.
  let notification: { status: string; error?: string } = { status: "pending" };
  try {
    const r = await notifyNewBooking(appointment);
    notification = { status: r.status, error: r.error };
  } catch (e) {
    notification = { status: "failed", error: e instanceof Error ? e.message : "Notification error" };
  }

  return NextResponse.json({ reference: appointment.reference, appointment, notification }, { status: 201 });
}
