import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getPatientImage } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };
export async function GET(_request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const img = await getPatientImage(Number(id));
  if (!img) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const buf = Buffer.from(img.data_base64, "base64");
  return new NextResponse(buf, {
    headers: {
      "Content-Type": img.mime_type,
      "Content-Length": String(buf.length),
      "Cache-Control": "private, no-store",
      "Content-Disposition": `inline; filename="${img.file_name.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
    },
  });
}
