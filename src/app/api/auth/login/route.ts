import { NextResponse } from "next/server";
import { checkPassword, createSessionToken, sessionCookie, rateLimit, totpRequired, verifyTotp } from "@/lib/auth";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = rateLimit(`login:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json({ error: "too_many_attempts" }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as { password?: string; code?: string };
  if (!body.password || !checkPassword(body.password)) {
    return NextResponse.json({ error: "invalid_password" }, { status: 401 });
  }
  if (totpRequired() && !verifyTotp(String(body.code || ""))) {
    return NextResponse.json({ error: "invalid_code" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie.name, createSessionToken(), sessionCookie.options);
  return response;
}
