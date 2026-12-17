import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { addPatientImage, deletePatientImage, getAppointment, listPatientImages } from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024; // 2MB (stored in DB as base64; keep safe)

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const appointmentId = Number(new URL(request.url).searchParams.get("appointmentId"));
  if (!appointmentId) return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  const images = await listPatientImages(appointmentId);
  return NextResponse.json({ images });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  const appointmentId = Number(form.get("appointmentId"));
  const kind = String(form.get("kind") || "clinical") as "before" | "after" | "xray" | "clinical";
  const note = String(form.get("note") || "").trim().slice(0, 500) || null;
  const takenAt = String(form.get("takenAt") || "").trim() || null;
  const file = form.get("file");
  if (!appointmentId || !(file instanceof File)) return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  if (!["before", "after", "xray", "clinical"].includes(kind)) return NextResponse.json({ error: "invalid_kind" }, { status: 400 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "invalid_type" }, { status: 400 });
  if (file.size <= 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "invalid_size" }, { status: 400 });

  const appt = await getAppointment(appointmentId);
  if (!appt) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const bytes = Buffer.from(await file.arrayBuffer());
  const data_base64 = bytes.toString("base64");
  const image = await addPatientImage({
    appointment_id: appointmentId,
    kind,
    note,
    taken_at: takenAt,
    mime_type: file.type,
    file_name: file.name.slice(0, 120) || "image",
    size_bytes: bytes.length,
    data_base64,
  });
  return NextResponse.json({ image }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  await deletePatientImage(id);
  return NextResponse.json({ ok: true });
}
