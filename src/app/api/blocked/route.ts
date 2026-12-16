import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { addBlocked, listBlocked, removeBlocked } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ blocked: await listBlocked() });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { date?: string; time?: string };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date ?? "") || !/^\d{2}:\d{2}$/.test(body.time ?? "")) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }
  await addBlocked(body.date!, body.time!);
  return NextResponse.json({ blocked: await listBlocked() }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  await removeBlocked(id);
  return NextResponse.json({ blocked: await listBlocked() });
}
