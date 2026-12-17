"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Loader2, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { allSlots, clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";

type Slot = { time: string; available: boolean };

function localToday() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function addDays(days: number) {
  const d = new Date(Date.now() + 60 * 60 * 1000 + days * 86400000);
  return d.toISOString().slice(0, 10);
}

const quickLabels = {
  ar: ["اليوم", "غداً", "بعد غد"],
  fr: ["Aujourd'hui", "Demain", "Après-demain"],
  en: ["Today", "Tomorrow", "In 2 days"],
};

export default function BookingForm() {
  const { t, lang, dir } = useLang();
  const Chevron = dir === "rtl" ? ChevronLeft : ChevronRight;
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", service: "", notes: "" });
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const min = useMemo(() => localToday(), []);
  const max = useMemo(() => addDays(90), []);

  useEffect(() => {
    const service = new URLSearchParams(window.location.search).get("service");
    if (service && clinic.services.some((s) => s.id === service)) {
      setForm((f) => ({ ...f, service }));
    }
  }, []);

  useEffect(() => {
    if (!date || date < min) {
      setSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    setTime("");
    fetch(`/api/slots?date=${date}`)
      .then((r) => r.json())
      .then((d) => { if (!cancelled) setSlots(d.slots ?? []); })
      .catch(() => { if (!cancelled) setSlots(allSlots().map((s) => ({ time: s, available: true }))); })
      .finally(() => { if (!cancelled) setLoadingSlots(false); });
    return () => { cancelled = true; };
  }, [date, min]);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.full_name.trim() || !form.phone.trim() || !form.service || !date || !time) {
      setError(t("book.errorFields"));
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, date, time }),
      });
      const data = await res.json();
      if (res.ok) {
        setReference(data.reference);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (data.error === "slot_unavailable") {
        setError(t("book.errorFull"));
        fetch(`/api/slots?date=${date}`).then((r) => r.json()).then((d) => setSlots(d.slots ?? []));
      } else {
        setError(t("book.errorGeneric"));
      }
    } catch {
      setError(t("book.errorGeneric"));
    } finally {
      setSending(false);
    }
  }

  if (reference) {
    const waText = encodeURIComponent(
      `${t("book.successTitle")} — ${clinic.name}\n${t("book.reference")}: ${reference}\n${t("book.date")}: ${date}\n${t("book.time")}: ${time}`
    );
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center sm:p-12">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="text-3xl font-black text-ink">{t("book.successTitle")}</h2>
        <p className="mx-auto mt-4 max-w-md text-sm font-medium leading-8 text-ink/55">{t("book.successDesc")}</p>
        <div className="mx-auto mt-7 max-w-xs rounded-3xl border border-dashed border-brand-300/60 bg-brand-50 p-5">
          <div className="text-[11px] font-black text-brand-600">{t("book.reference")}</div>
          <div className="mt-1 text-3xl font-black tracking-wider text-ink" dir="ltr">{reference}</div>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={`https://wa.me/${clinic.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer" className="btn-primary !bg-[#25D366] !shadow-none">
            <MessageCircle className="h-5 w-5" /> {t("contact.whatsapp")}
          </a>
          <Link href="/track" className="btn-ghost">{t("book.track")}</Link>
        </div>
        <button onClick={() => { setReference(""); setForm({ full_name: "", phone: "", email: "", service: "", notes: "" }); setDate(""); setTime(""); }} className="mt-6 text-xs font-black text-brand-700 underline underline-offset-4">
          {t("book.again")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-9">
      <div className="mb-8 grid grid-cols-3 gap-2">
        {[
          { n: "01", label: lang === "ar" ? "بياناتك" : lang === "fr" ? "Vos coordonnées" : "Your details" },
          { n: "02", label: lang === "ar" ? "الموعد" : lang === "fr" ? "Le rendez-vous" : "The visit" },
          { n: "03", label: lang === "ar" ? "التأكيد" : lang === "fr" ? "Confirmation" : "Confirmation" },
        ].map((s) => (
          <div key={s.n} className="rounded-2xl bg-mist px-3 py-3 text-center">
            <div className="text-[10px] font-black text-brand-500" dir="ltr">{s.n}</div>
            <div className="mt-0.5 text-[11px] font-bold text-ink/60">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">{t("book.name")} *</label>
          <input className="field" value={form.full_name} onChange={(e) => set("full_name", e.target.value)} placeholder={t("book.namePh")} required />
        </div>
        <div>
          <label className="label">{t("book.phone")} *</label>
          <input className="field" dir="ltr" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder={t("book.phonePh")} required />
        </div>
        <div>
          <label className="label">{t("book.email")}</label>
          <input className="field" dir="ltr" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder={t("book.emailPh")} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">{t("book.service")} *</label>
          <select className="field" value={form.service} onChange={(e) => set("service", e.target.value)} required>
            <option value="">{t("book.servicePh")}</option>
            {clinic.services.map((s) => <option key={s.id} value={s.id}>{localized(s.name, lang)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">{t("book.date")} *</label>
          <input className="field" type="date" min={min} max={max} value={date} onChange={(e) => setDate(e.target.value)} required />
          <div className="mt-2 flex gap-2">
            {quickLabels[lang].map((label, i) => (
              <button type="button" key={label} onClick={() => setDate(addDays(i))} className="rounded-full bg-brand-50 px-3 py-1 text-[10px] font-black text-brand-700 transition hover:bg-brand-100">
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">{t("book.time")} *</label>
          <div className="flex h-[52px] items-center gap-2 rounded-2xl border border-brand-900/10 bg-white px-4">
            <Clock3 className="h-4 w-4 text-brand-500" />
            <select className="w-full bg-transparent text-sm font-bold outline-none disabled:opacity-50" value={time} onChange={(e) => setTime(e.target.value)} disabled={!date || loadingSlots} required>
              <option value="">{loadingSlots ? t("common.loading") : t("book.timePh")}</option>
              {slots.filter((s) => s.available).map((s) => <option key={s.time} value={s.time} dir="ltr">{s.time}</option>)}
            </select>
            <Chevron className="h-4 w-4 text-brand-400" />
          </div>
        </div>

        <div className="sm:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <label className="label !mb-0">{t("book.slotsTitle")}</label>
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-ink/45"><Sparkles className="h-3 w-3" /> {localized(clinic.hours, lang)}</span>
          </div>
          {!date ? (
            <div className="rounded-2xl border border-dashed border-teal-900/10 p-5 text-center text-xs font-bold text-ink/40">{t("book.chooseDate")}</div>
          ) : loadingSlots ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs font-bold text-brand-600"><Loader2 className="h-4 w-4 animate-spin" /> {t("common.loading")}</div>
          ) : slots.every((s) => !s.available) ? (
            <div className="rounded-2xl border border-dashed border-gold-400/40 bg-gold-300/10 p-5 text-center text-xs font-bold text-brand-600">{t("book.noSlots")}</div>
          ) : (
            <div className="grid max-h-52 grid-cols-4 gap-2 overflow-y-auto rounded-2xl border border-brand-100 bg-brand-50/40 p-3 sm:grid-cols-6">
              {slots.map((s) => (
                <button
                  type="button"
                  key={s.time}
                  disabled={!s.available}
                  onClick={() => setTime(s.time)}
                  className={`rounded-xl px-1 py-2 text-[11px] font-black transition ${
                    time === s.time
                      ? "bg-brand-500 text-white shadow"
                      : s.available
                        ? "bg-white text-brand-800 hover:bg-brand-50"
                        : "cursor-not-allowed bg-transparent text-ink/25 line-through"
                  }`}
                  dir="ltr"
                >
                  {s.time}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="label">{t("book.notes")}</label>
          <textarea className="field min-h-24 resize-y" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder={t("book.notesPh")} />
        </div>
      </div>

      {error && <p className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}

      <button type="submit" disabled={sending} className="btn-primary mt-8 w-full !py-4">
        {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <CalendarDays className="h-5 w-5" />}
        {sending ? t("book.sending") : t("book.submit")}
      </button>
      <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11px] font-semibold text-ink/40">
        <ShieldCheck className="h-3.5 w-3.5 text-brand-500" /> {t("book.privacy")}
      </p>
      <p className="mt-2 text-center text-[11px] font-semibold text-brand-700/70">{t("book.whatsappNote")}</p>
    </form>
  );
}
