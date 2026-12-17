import { clinic } from "@/lib/content";
import { setWhatsappStatus, type Appointment } from "@/lib/db";

type SendResult = { ok: boolean; status: "sent" | "failed" | "skipped"; error?: string };

function serviceLabel(id: string) {
  return clinic.services.find((s) => s.id === id)?.name.en || id;
}

export function buildBookingMessage(a: Pick<Appointment, "reference" | "full_name" | "phone" | "service" | "date" | "time" | "notes">) {
  return [
    "🔔 NEW APPOINTMENT – PERFECT SMILE",
    "",
    "A new booking was received from the website.",
    "",
    `👤 Patient: ${a.full_name}`,
    `📞 Phone: ${a.phone}`,
    `🦷 Service: ${serviceLabel(a.service)}`,
    `📅 Date: ${a.date}`,
    `🕒 Time: ${a.time}`,
    `📝 Notes: ${a.notes?.trim() || "-"}`,
    "",
    `Booking ID: ${a.reference}`,
    "",
    "Please open the doctor panel to review and confirm the booking.",
  ].join("\n");
}

async function sendOnce(message: string): Promise<SendResult> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = (process.env.WHATSAPP_NOTIFY_TO || clinic.whatsapp).replace(/[^\d]/g, "");
  if (!token || !phoneNumberId) {
    return { ok: false, status: "skipped", error: "WhatsApp Cloud API not configured (missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID)." };
  }

  const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME;
  const payload = templateName
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [{ type: "body", parameters: [{ type: "text", text: message.slice(0, 1024) }] }],
        },
      }
    : {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: false, body: message },
      };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = (data as { error?: { message?: string } })?.error?.message || `HTTP ${res.status}`;
    return { ok: false, status: "failed", error: err };
  }
  return { ok: true, status: "sent" };
}

export async function notifyNewBooking(appointment: Appointment) {
  const message = buildBookingMessage(appointment);
  const delays = [0, 1500, 4000];
  let last: SendResult = { ok: false, status: "failed", error: "Unknown error" };
  for (let i = 0; i < delays.length; i++) {
    if (delays[i] > 0) await new Promise((r) => setTimeout(r, delays[i]));
    try {
      last = await sendOnce(message);
    } catch (e) {
      last = { ok: false, status: "failed", error: e instanceof Error ? e.message : "Network error" };
    }
    if (last.ok || last.status === "skipped") break;
  }
  try {
    await setWhatsappStatus(appointment.id, last.status, last.error ?? null);
  } catch {
    // booking/notification log failure must not crash caller
  }
  return last;
}
