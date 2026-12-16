import { neon } from "@neondatabase/serverless";

export type Status = "pending" | "confirmed" | "cancelled" | "completed";

export type Appointment = {
  id: number;
  reference: string;
  full_name: string;
  phone: string;
  email: string | null;
  service: string;
  date: string;
  time: string;
  notes: string | null;
  status: Status;
  created_at: string;
  updated_at: string;
};

export type BlockedSlot = { id: number; date: string; time: string };

type GlobalWithDb = typeof globalThis & {
  __clinicSql?: ReturnType<typeof neon>;
  __clinicInit?: Promise<void>;
};

function getSql() {
  const g = globalThis as GlobalWithDb;
  if (g.__clinicSql) return g.__clinicSql;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Set it to your Neon Postgres connection string (Vercel adds it automatically when you connect Neon)."
    );
  }
  g.__clinicSql = neon(url);
  return g.__clinicSql;
}

async function init() {
  const g = globalThis as GlobalWithDb;
  if (g.__clinicInit) return g.__clinicInit;
  const sql = getSql();
  g.__clinicInit = (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS appointments (
        id BIGSERIAL PRIMARY KEY,
        reference TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        service TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        notes TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_appt_slot ON appointments(date, time)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_appt_phone ON appointments(phone)`;
    await sql`
      CREATE TABLE IF NOT EXISTS blocked_slots (
        id BIGSERIAL PRIMARY KEY,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        UNIQUE(date, time)
      )
    `;
  })().catch((err) => {
    // allow retry on next call if init failed (e.g. DB was waking up)
    g.__clinicInit = undefined;
    throw err;
  });
  return g.__clinicInit;
}

function makeReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `PS-${out}`;
}

export function normalizePhone(phone: string) {
  return phone.replace(/[^\d]/g, "").slice(-9);
}

function row<T>(rows: unknown): T | undefined {
  return Array.isArray(rows) ? ((rows[0] as T | undefined) ?? undefined) : undefined;
}

export async function createAppointment(
  input: Omit<Appointment, "id" | "reference" | "status" | "created_at" | "updated_at">
) {
  await init();
  const sql = getSql();
  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = makeReference();
    try {
      const rows = await sql`
        INSERT INTO appointments (reference, full_name, phone, email, service, date, time, notes)
        VALUES (${reference}, ${input.full_name}, ${input.phone}, ${input.email}, ${input.service}, ${input.date}, ${input.time}, ${input.notes})
        RETURNING *
      `;
      return row<Appointment>(rows) as Appointment;
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "23505" && attempt < 4) continue; // unique reference collision, retry
      throw err;
    }
  }
  throw new Error("Could not generate a unique reference");
}

export async function getAppointment(id: number) {
  await init();
  const rows = await getSql()`SELECT * FROM appointments WHERE id = ${id} LIMIT 1`;
  return row<Appointment>(rows as unknown[]);
}

export async function findAppointment(reference: string, phone: string) {
  await init();
  const ref = reference.trim().toUpperCase();
  const ph = normalizePhone(phone);
  const rows = await getSql()`
    SELECT * FROM appointments
    WHERE reference = ${ref} AND phone = ${ph}
    ORDER BY id DESC
    LIMIT 1
  `;
  return row<Appointment>(rows as unknown[]);
}

export async function listAppointments() {
  await init();
  const rows = await getSql()`SELECT * FROM appointments ORDER BY date DESC, time DESC, id DESC LIMIT 300`;
  return rows as Appointment[];
}

export async function updateStatus(id: number, status: Status) {
  await init();
  const rows = await getSql()`
    UPDATE appointments SET status = ${status}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return row<Appointment>(rows as unknown[]);
}

export async function deleteAppointment(id: number) {
  await init();
  await getSql()`DELETE FROM appointments WHERE id = ${id}`;
}

export async function countForSlot(date: string, time: string) {
  await init();
  const rows = await getSql()`
    SELECT COUNT(*)::int AS n FROM appointments
    WHERE date = ${date} AND time = ${time} AND status IN ('pending','confirmed')
  `;
  return (row<{ n: number }>(rows as unknown[])?.n ?? 0) as number;
}

export async function isBlocked(date: string, time: string) {
  await init();
  const rows = await getSql()`SELECT 1 AS ok FROM blocked_slots WHERE date = ${date} AND time = ${time} LIMIT 1`;
  return (rows as unknown[]).length > 0;
}

export async function listBlocked() {
  await init();
  const rows = await getSql()`
    SELECT * FROM blocked_slots
    WHERE date >= to_char(CURRENT_DATE, 'YYYY-MM-DD')
    ORDER BY date, time
  `;
  return rows as BlockedSlot[];
}

export async function addBlocked(date: string, time: string) {
  await init();
  await getSql()`INSERT INTO blocked_slots (date, time) VALUES (${date}, ${time}) ON CONFLICT (date, time) DO NOTHING`;
}

export async function removeBlocked(id: number) {
  await init();
  await getSql()`DELETE FROM blocked_slots WHERE id = ${id}`;
}

export async function stats() {
  await init();
  const sql = getSql();
  const rows = (await sql`SELECT status, COUNT(*)::int AS n FROM appointments GROUP BY status`) as Array<{
    status: Status;
    n: number;
  }>;
  const map = Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<Record<Status, number>>;
  const todayRows = (await sql`SELECT COUNT(*)::int AS n FROM appointments WHERE date = to_char(CURRENT_DATE, 'YYYY-MM-DD')`) as Array<{ n: number }>;
  return {
    total: Object.values(map).reduce((a, b) => a + (b ?? 0), 0),
    pending: map.pending ?? 0,
    confirmed: map.confirmed ?? 0,
    today: todayRows[0]?.n ?? 0,
  };
}
