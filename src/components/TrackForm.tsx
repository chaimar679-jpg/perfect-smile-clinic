"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, Loader2, Search, ShieldCheck, XCircle } from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";

type TrackResult = {
  reference: string;
  full_name: string;
  service: string;
  date: string;
  time: string;
  status: string;
};

export default function TrackForm() {
  const { t, lang } = useLang();
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setNotFound(false);
    setResult(null);
    try {
      const res = await fetch(`/api/track?ref=${encodeURIComponent(ref)}&phone=${encodeURIComponent(phone)}`);
      if (res.ok) {
        const data = await res.json();
        setResult(data.appointment);
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  const statusMap: Record<string, string> = {
    pending: t("track.pending"),
    confirmed: t("track.confirmed"),
    cancelled: t("track.cancelled"),
    completed: t("track.completed"),
  };

  return (
    <div className="mx-auto max-w-2xl">
      <form onSubmit={search} className="card p-6 sm:p-9">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label">{t("track.reference")} *</label>
            <input className="field" dir="ltr" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder={t("track.referencePh")} required />
          </div>
          <div>
            <label className="label">{t("book.phone")} *</label>
            <input className="field" dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("book.phonePh")} required />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary mt-7 w-full !py-4">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
          {loading ? t("common.loading") : t("track.button")}
        </button>
      </form>

      {notFound && (
        <div className="mt-5 flex items-center gap-3 rounded-3xl border border-red-100 bg-red-50 p-5 text-sm font-bold text-red-700">
          <XCircle className="h-5 w-5 shrink-0" /> {t("track.notFound")}
        </div>
      )}

      {result && (
        <div className="card mt-6 overflow-hidden !p-0">
          <div className="flex items-center justify-between bg-gradient-to-l from-brand-500 to-brand-700 px-6 py-5 text-white">
            <div>
              <div className="text-[11px] font-bold text-white/60">{t("track.resultTitle")}</div>
              <div className="mt-1 text-2xl font-black" dir="ltr">{result.reference}</div>
            </div>
            <span className={`rounded-full px-4 py-2 text-xs font-black ${result.status === "confirmed" ? "bg-[#25D366]/20 text-[#8ff0b2]" : result.status === "cancelled" ? "bg-red-400/20 text-red-100" : "bg-white/20 text-white"}`}>
              {statusMap[result.status] ?? result.status}
            </span>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <div className="rounded-2xl bg-brand-50/60 p-4">
              <div className="text-[10px] font-bold text-brand-600/70">{t("admin.name")}</div>
              <div className="mt-1 font-black text-ink">{result.full_name}</div>
            </div>
            <div className="rounded-2xl bg-brand-50/60 p-4">
              <div className="text-[10px] font-bold text-brand-600/70">{t("admin.service")}</div>
              <div className="mt-1 font-black text-ink">{localized(clinic.services.find((s) => s.id === result.service)?.name ?? clinic.specialty, lang)}</div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-brand-50/60 p-4">
              <CalendarDays className="h-5 w-5 text-brand-500" />
              <div><div className="text-[10px] font-bold text-brand-600/70">{t("book.date")}</div><div className="font-black" dir="ltr">{result.date}</div></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-brand-50/60 p-4">
              <Clock3 className="h-5 w-5 text-brand-500" />
              <div><div className="text-[10px] font-bold text-brand-600/70">{t("book.time")}</div><div className="font-black" dir="ltr">{result.time}</div></div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-100 px-6 py-4">
            <span className="flex items-center gap-2 text-[11px] font-bold text-ink/45"><ShieldCheck className="h-4 w-4" /> {t("book.privacy")}</span>
            {result.status === "confirmed" && <CheckCircle2 className="h-5 w-5 text-brand-500" />}
            <Link href="/book" className="text-xs font-black text-brand-700 underline underline-offset-4">{t("book.again")}</Link>
          </div>
        </div>
      )}
    </div>
  );
}
