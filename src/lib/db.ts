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
  is_read: boolean;
  whatsapp_status: "pending" | "sent" | "failed" | "skipped";
  whatsapp_error: string | null;
  whatsapp_sent_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BlockedSlot = { id: number; date: string; time: string };
export type PatientImage = {
  id: number;
  appointment_id: number;
  kind: "before" | "after" | "xray" | "clinical";
  note: string | null;
  taken_at: string | null;
  mime_type: string;
  file_name: string;
  size_bytes: number;
  created_at: string;
};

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
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        whatsapp_status TEXT NOT NULL DEFAULT 'pending',
        whatsapp_error TEXT,
        whatsapp_sent_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_appt_slot ON appointments(date, time)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_appt_phone ON appointments(phone)`;
    // safe migrations for existing DBs
    await sql`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT FALSE`;
    await sql`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS whatsapp_status TEXT NOT NULL DEFAULT 'pending'`;
    await sql`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS whatsapp_error TEXT`;
    await sql`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS whatsapp_sent_at TIMESTAMPTZ`;

    await sql`
      CREATE TABLE IF NOT EXISTS blocked_slots (
        id BIGSERIAL PRIMARY KEY,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        UNIQUE(date, time)
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS patient_images (
        id BIGSERIAL PRIMARY KEY,
        appointment_id BIGINT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
        kind TEXT NOT NULL DEFAULT 'clinical',
        note TEXT,
        taken_at TEXT,
        mime_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        data_base64 TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_patient_images_appt ON patient_images(appointment_id, created_at DESC)`;
  })().catch((err) => {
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
  input: Omit<Appointment, "id" | "reference" | "status" | "is_read" | "whatsapp_status" | "whatsapp_error" | "whatsapp_sent_at" | "created_at" | "updated_at">
) {
  await init();
  const sql = getSql();
  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = makeReference();
    try {
      const rows = await sql`
        INSERT INTO appointments (reference, full_name, phone, email, service, date, time, notes, status, is_read, whatsapp_status)
        VALUES (${reference}, ${input.full_name}, ${input.phone}, ${input.email}, ${input.service}, ${input.date}, ${input.time}, ${input.notes}, 'pending', false, 'pending')
        RETURNING *
      `;
      return row<Appointment>(rows) as Appointment;
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "23505" && attempt < 4) continue;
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
  const rows = await getSql()`SELECT * FROM appointments ORDER BY date ASC, time ASC, id DESC LIMIT 500`;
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

export async function markAppointmentsRead(ids?: number[]) {
  await init();
  const sql = getSql();
  if (ids && ids.length > 0) {
    await sql`UPDATE appointments SET is_read = true, updated_at = NOW() WHERE id = ANY(${ids})`;
  } else {
    await sql`UPDATE appointments SET is_read = true, updated_at = NOW() WHERE is_read = false`;
  }
}

export async function setWhatsappStatus(id: number, status: Appointment["whatsapp_status"], errorMsg?: string | null) {
  await init();
  await getSql()`
    UPDATE appointments
    SET whatsapp_status = ${status}, whatsapp_error = ${errorMsg ?? null}, whatsapp_sent_at = ${status === "sent" ? new Date().toISOString() : null}, updated_at = NOW()
    WHERE id = ${id}
  `;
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

export async function addPatientImage(input: { appointment_id: number; kind: PatientImage["kind"]; note: string | null; taken_at: string | null; mime_type: string; file_name: string; size_bytes: number; data_base64: string; }) {
  await init();
  const rows = await getSql()`
    INSERT INTO patient_images (appointment_id, kind, note, taken_at, mime_type, file_name, size_bytes, data_base64)
    VALUES (${input.appointment_id}, ${input.kind}, ${input.note}, ${input.taken_at}, ${input.mime_type}, ${input.file_name}, ${input.size_bytes}, ${input.data_base64})
    RETURNING id, appointment_id, kind, note, taken_at, mime_type, file_name, size_bytes, created_at
  `;
  return row<PatientImage>(rows as unknown[]) as PatientImage;
}

export async function listPatientImages(appointmentId: number) {
  await init();
  const rows = await getSql()`
    SELECT id, appointment_id, kind, note, taken_at, mime_type, file_name, size_bytes, created_at
    FROM patient_images WHERE appointment_id = ${appointmentId}
    ORDER BY created_at DESC, id DESC
  `;
  return rows as PatientImage[];
}

export async function getPatientImage(id: number) {
  await init();
  const rows = await getSql()`SELECT id, appointment_id, kind, note, taken_at, mime_type, file_name, size_bytes, data_base64, created_at FROM patient_images WHERE id=${id} LIMIT 1`;
  return row<PatientImage & { data_base64: string }>(rows as unknown[]);
}

export async function deletePatientImage(id: number) {
  await init();
  await getSql()`DELETE FROM patient_images WHERE id=${id}`;
}
