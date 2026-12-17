import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ps_session";
const secret = process.env.SESSION_SECRET || "change-this-secret-in-production";
export const ADMIN_PATH = (process.env.ADMIN_PATH || "/ps-7k9v2q-access").replace(/\/+$/, "") || "/ps-7k9v2q-access";

function sign(payload: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 1000 * 60 * 60 * 24 * 7, role: "doctor" })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token?: string | null) {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp: number; role?: string };
    return data.exp > Date.now() && data.role === "doctor";
  } catch {
    return false;
  }
}

export const sessionCookie = {
  name: COOKIE,
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  },
};

export async function isAdmin() {
  const store = await cookies();
  return verifySessionToken(store.get(COOKIE)?.value);
}

export function checkPassword(password: string) {
  const expected = process.env.DOCTOR_PASSWORD || "ChangeMe123!";
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Optional TOTP (RFC 6238) if ADMIN_TOTP_SECRET is set (base32)
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function b32Decode(input: string) {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const c of clean) {
    const val = B32.indexOf(c);
    if (val < 0) continue;
    bits += val.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}
export function totpRequired() {
  return !!process.env.ADMIN_TOTP_SECRET;
}
export function verifyTotp(code: string) {
  const secretB32 = process.env.ADMIN_TOTP_SECRET;
  if (!secretB32) return true;
  const key = b32Decode(secretB32);
  if (key.length === 0) return false;
  const now = Math.floor(Date.now() / 1000);
  const normalized = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;
  for (const offset of [-1, 0, 1]) {
    const counter = Math.floor(now / 30) + offset;
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter));
    const h = crypto.createHmac("sha1", key).update(buf).digest();
    const idx = h[h.length - 1] & 0x0f;
    const num = ((h[idx] & 0x7f) << 24) | ((h[idx + 1] & 0xff) << 16) | ((h[idx + 2] & 0xff) << 8) | (h[idx + 3] & 0xff);
    const otp = String(num % 1000000).padStart(6, "0");
    if (otp === normalized) return true;
  }
  return false;
}

// simple in-memory rate limit (best-effort per server instance)
type Bucket = { count: number; resetAt: number };
const buckets = (globalThis as typeof globalThis & { __rl?: Map<string, Bucket> }).__rl ?? new Map<string, Bucket>();
(globalThis as typeof globalThis & { __rl?: Map<string, Bucket> }).__rl = buckets;
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  if (b.count >= limit) return { ok: false, remaining: 0, retryAfterMs: b.resetAt - now };
  b.count += 1;
  return { ok: true, remaining: limit - b.count };
}
