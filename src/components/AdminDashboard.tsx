"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CalendarCheck2, Check, Clock3, LogOut, Mail, MessageCircle, Phone, Plus,
  Search, Smile, Trash2, X,
} from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";
import type { Appointment, BlockedSlot, Status } from "@/lib/db";

type Props = { initial: Appointment[]; initialBlocked: BlockedSlot[] };

const statusStyles: Record<Status, string> = {
  pending: "bg-gold-300/30 text-gold-600",
  confirmed: "bg-teal-50 text-teal-700",
  cancelled: "bg-red-50 text-red-600",
  completed: "bg-slate-100 text-slate-600",
};

export default function AdminDashboard({ initial, initialBlocked }: Props) {
  const { t, lang } = useLang();
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [blocked, setBlocked] = useState(initialBlocked);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [busy, setBusy] = useState<number | null>(null);
  const [blockDate, setBlockDate] = useState("");
  const [blockTime, setBlockTime] = useState("09:00");
  const [notice, setNotice] = useState("");

  const stats = useMemo(() => ({
    total: items.length,
    pending: items.filter((a) => a.status === "pending").length,
    confirmed: items.filter((a) => a.status === "confirmed").length,
    today: items.filter((a) => a.date === new Date(Date.now() + 3600000).toISOString().slice(0, 10)).length,
  }), [items]);

  const filtered = useMemo(() => items.filter((a) => {
    const matchStatus = filter === "all" || a.status === filter;
    const q = query.trim().toLowerCase();
    const matchQuery = !q || a.full_name.toLowerCase().includes(q) || a.phone.includes(q) || a.reference.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  }), [items, filter, query]);

  async function api(url: string, options?: RequestInit) {
    const res = await fetch(url, options);
    if (res.status === 401) { router.push("/admin/login"); router.refresh(); return null; }
    return res.json().catch(() => ({}));
  }

  async function setStatus(id: number, status: Status) {
    setBusy(id);
    const data = await api(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (data?.appointment) {
      setItems((list) => list.map((a) => (a.id === id ? data.appointment : a)));
      setNotice(status === "confirmed" ? t("admin.notify") : "");
    }
    setBusy(null);
  }

  async function remove(id: number) {
    if (!window.confirm(t("admin.delete") + "?")) return;
    setBusy(id);
    await api(`/api/appointments/${id}`, { method: "DELETE" });
    setItems((list) => list.filter((a) => a.id !== id));
    setBusy(null);
  }

  async function addBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!blockDate || !blockTime) return;
    const data = await api("/api/blocked", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: blockDate, time: blockTime }),
    });
    if (data?.blocked) setBlocked(data.blocked);
    setBlockDate("");
  }

  async function removeBlock(id: number) {
    const data = await api(`/api/blocked?id=${id}`, { method: "DELETE" });
    if (data?.blocked) setBlocked(data.blocked);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const statusLabel: Record<Status, string> = {
    pending: t("track.pending"),
    confirmed: t("track.confirmed"),
    cancelled: t("track.cancelled"),
    completed: t("track.completed"),
  };

  const filters: Array<{ id: "all" | Status; label: string }> = [
    { id: "all", label: t("admin.all") },
    { id: "pending", label: t("admin.pending") },
    { id: "confirmed", label: t("admin.confirmed") },
    { id: "cancelled", label: t("track.cancelled") },
    { id: "completed", label: t("track.completed") },
  ];

  return (
    <div className="min-h-screen bg-cream py-10">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-card">
              <Smile className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-black text-ink">{t("admin.dashboard")}</h1>
              <p className="text-xs font-bold text-teal-900/45">{clinic.name} · {t("admin.welcome")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="btn-ghost !px-4 !py-2.5 !text-xs">{t("common.backHome")}</Link>
            <button onClick={logout} className="btn-primary !px-4 !py-2.5 !text-xs !bg-ink !shadow-none hover:!bg-teal-900">
              <LogOut className="h-4 w-4" /> {t("admin.logout")}
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: CalendarCheck2, label: t("admin.total"), value: stats.total, color: "text-teal-700 bg-teal-50" },
            { icon: Clock3, label: t("admin.pending"), value: stats.pending, color: "text-gold-600 bg-gold-300/20" },
            { icon: Check, label: t("admin.confirmed"), value: stats.confirmed, color: "text-[#1e9e5a] bg-[#25D366]/10" },
            { icon: Smile, label: t("admin.today"), value: stats.today, color: "text-teal-800 bg-teal-100" },
          ].map((s) => (
            <div key={s.label} className="card !p-5">
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}><s.icon className="h-5 w-5" /></span>
                <span className="text-3xl font-black text-ink" dir="ltr">{s.value}</span>
              </div>
              <div className="mt-3 text-xs font-bold text-teal-900/45">{s.label}</div>
            </div>
          ))}
        </div>

        {notice && <div className="mt-5 rounded-2xl bg-teal-50 px-5 py-3 text-xs font-bold text-teal-800">{notice}</div>}

        <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_300px]">
          <div className="card !p-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-900/5 p-5">
              <h2 className="text-lg font-black text-ink">{t("admin.list")}</h2>
              <div className="relative w-full sm:w-64">
                <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-500" />
                <input className="field !py-2.5 !ps-10 !text-xs" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("admin.search")} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-b border-teal-900/5 px-5 py-3">
              {filters.map((f) => (
                <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-full px-4 py-1.5 text-[11px] font-black transition ${filter === f.id ? "bg-teal-700 text-white" : "bg-mist text-teal-900/55 hover:bg-teal-50"}`}>
                  {f.label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="p-12 text-center text-sm font-bold text-teal-900/40">{t("admin.empty")}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-start text-sm">
                  <thead className="bg-mist/70 text-[11px] font-black text-teal-900/45">
                    <tr>
                      <th className="px-5 py-3 text-start">{t("admin.name")}</th>
                      <th className="px-3 py-3 text-start">{t("admin.service")}</th>
                      <th className="px-3 py-3 text-start">{t("admin.when")}</th>
                      <th className="px-3 py-3 text-start">{t("admin.contact")}</th>
                      <th className="px-3 py-3 text-start">{t("admin.status")}</th>
                      <th className="px-5 py-3 text-start">{t("admin.actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((a) => {
                      const service = clinic.services.find((s) => s.id === a.service);
                      const waText = encodeURIComponent(
                        `${lang === "ar" ? "مرحبا" : lang === "fr" ? "Bonjour" : "Hello"} ${a.full_name}، ${lang === "ar" ? "تم تأكيد موعدك في" : lang === "fr" ? "votre rendez-vous chez" : "your appointment at"} ${clinic.name} ${lang === "ar" ? "بتاريخ" : lang === "fr" ? "le" : "on"} ${a.date} ${lang === "ar" ? "الساعة" : lang === "fr" ? "à" : "at"} ${a.time}. 😊`
                      );
                      return (
                        <tr key={a.id} className="border-t border-teal-900/5 transition hover:bg-mist/50">
                          <td className="px-5 py-4">
                            <div className="font-black text-ink">{a.full_name}</div>
                            <div className="mt-0.5 text-[10px] font-bold text-teal-900/35" dir="ltr">{a.reference}</div>
                          </td>
                          <td className="px-3 py-4 text-xs font-bold text-teal-900/65">{service ? localized(service.name, lang) : a.service}</td>
                          <td className="px-3 py-4">
                            <div className="text-xs font-black" dir="ltr">{a.date}</div>
                            <div className="flex items-center gap-1 text-[11px] font-bold text-teal-600" dir="ltr"><Clock3 className="h-3 w-3" /> {a.time}</div>
                          </td>
                          <td className="px-3 py-4">
                            <a href={`tel:0${a.phone}`} dir="ltr" className="flex items-center gap-1 text-xs font-bold text-teal-800 hover:underline"><Phone className="h-3 w-3" /> 0{a.phone}</a>
                            {a.email && <a href={`mailto:${a.email}`} dir="ltr" className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-teal-900/40 hover:underline"><Mail className="h-3 w-3" /> {a.email}</a>}
                          </td>
                          <td className="px-3 py-4">
                            <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-black ${statusStyles[a.status]}`}>{statusLabel[a.status]}</span>
                            {a.notes && <div className="mt-1 max-w-[180px] truncate text-[10px] text-teal-900/35" title={a.notes}>{a.notes}</div>}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {a.status !== "confirmed" && (
                                <button disabled={busy === a.id} onClick={() => setStatus(a.id, "confirmed")} title={t("admin.confirm")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#1e9e5a] transition hover:bg-[#25D366]/25 disabled:opacity-40">
                                  <Check className="h-4 w-4" />
                                </button>
                              )}
                              {a.status !== "completed" && (
                                <button disabled={busy === a.id} onClick={() => setStatus(a.id, "completed")} title={t("admin.complete")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition hover:bg-teal-100 disabled:opacity-40">
                                  <CalendarCheck2 className="h-4 w-4" />
                                </button>
                              )}
                              {a.status !== "cancelled" && (
                                <button disabled={busy === a.id} onClick={() => setStatus(a.id, "cancelled")} title={t("admin.cancel")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-300/20 text-gold-600 transition hover:bg-gold-300/35 disabled:opacity-40">
                                  <X className="h-4 w-4" />
                                </button>
                              )}
                              <a href={`https://wa.me/213${a.phone}?text=${waText}`} target="_blank" rel="noreferrer" title={t("contact.whatsapp")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#1e9e5a] transition hover:bg-[#25D366]/25">
                                <MessageCircle className="h-4 w-4" />
                              </a>
                              <button disabled={busy === a.id} onClick={() => remove(a.id)} title={t("admin.delete")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100 disabled:opacity-40">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="card">
              <h2 className="text-base font-black text-ink">{t("admin.blocked")}</h2>
              <p className="mt-1 text-[11px] font-medium leading-6 text-teal-900/45">{t("admin.blockedDesc")}</p>
              <form onSubmit={addBlock} className="mt-4 space-y-3">
                <input type="date" className="field !py-2.5 !text-xs" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} required />
                <input type="time" className="field !py-2.5 !text-xs" dir="ltr" value={blockTime} onChange={(e) => setBlockTime(e.target.value)} step="1800" required />
                <button type="submit" className="btn-primary w-full !py-2.5 !text-xs"><Plus className="h-4 w-4" /> {t("admin.blockAdd")}</button>
              </form>
              <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
                {blocked.length === 0 ? (
                  <p className="text-center text-[11px] font-bold text-teal-900/35">{t("admin.blockEmpty")}</p>
                ) : blocked.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-xl bg-mist px-3 py-2 text-[11px] font-bold">
                    <span dir="ltr">{b.date} · {b.time}</span>
                    <button onClick={() => removeBlock(b.id)} className="text-red-400 hover:text-red-600"><X className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-gold-400/30 bg-gold-300/10 p-5">
              <div className="text-xs font-black text-gold-600">{t("contact.phone")}</div>
              <a href={`tel:${clinic.phoneRaw}`} dir="ltr" className="mt-1 block text-lg font-black text-ink">{clinic.phoneDisplay}</a>
              <a href={clinic.social.facebook} target="_blank" rel="noreferrer" className="mt-3 inline-block text-[11px] font-bold text-teal-700 underline underline-offset-4">Facebook · TikTok</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
