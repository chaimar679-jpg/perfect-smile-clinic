"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell, CalendarCheck2, Check, Clock3, ImagePlus, Loader2, LogOut, Mail, MessageCircle, Phone, Plus,
  Search, Smile, Trash2, Volume2, VolumeX, X, Eye,
} from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";
import type { Appointment, BlockedSlot, Status } from "@/lib/db";

type Props = { initial: Appointment[]; initialBlocked: BlockedSlot[] };
type PatientImage = { id: number; appointment_id: number; kind: "before"|"after"|"xray"|"clinical"; note: string | null; taken_at: string | null; mime_type: string; file_name: string; size_bytes: number; created_at: string };

const statusStyles: Record<Status, string> = {
  pending: "bg-brand-100 text-brand-700",
  confirmed: "bg-[#EAF8F0] text-[#1e9e5a]",
  cancelled: "bg-red-50 text-red-600",
  completed: "bg-slate-100 text-slate-600",
};

function playBeep() {
  try {
    const Ctx = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine"; o.frequency.value = 880;
    g.gain.value = 0.04;
    o.connect(g); g.connect(ctx.destination);
    o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, 180);
  } catch {}
}

function formatDay(dateStr: string, locale: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-DZ" : "en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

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
  const [sound, setSound] = useState(true);
  const [lastSeenCount, setLastSeenCount] = useState(initial.filter(a=>!a.is_read).length);
  const [openPatient, setOpenPatient] = useState<number | null>(null);
  const [images, setImages] = useState<PatientImage[]>([]);
  const [imgBusy, setImgBusy] = useState(false);
  const [imgKind, setImgKind] = useState<PatientImage["kind"]>("clinical");
  const [imgNote, setImgNote] = useState("");
  const [imgDate, setImgDate] = useState("");
  const [imgFile, setImgFile] = useState<File | null>(null);
  const knownIds = useRef(new Set(initial.map(i=>i.id)));

  const unread = items.filter((a) => !a.is_read).length;
  const stats = useMemo(() => ({
    total: items.length,
    pending: items.filter((a) => a.status === "pending").length,
    confirmed: items.filter((a) => a.status === "confirmed").length,
    today: items.filter((a) => a.date === new Date(Date.now() + 3600000).toISOString().slice(0, 10)).length,
  }), [items]);

  async function refresh(silent = true) {
    try {
      const res = await fetch("/api/appointments", { cache: "no-store" });
      if (res.status === 401) { router.push((process.env.NEXT_PUBLIC_ADMIN_PATH || "/ps-7k9v2q-access") + "/login"); return; }
      if (!res.ok) return;
      const data = await res.json();
      const next: Appointment[] = data.appointments ?? [];
      const newOnes = next.filter(n => !knownIds.current.has(n.id));
      if (newOnes.length > 0) {
        next.forEach(n=>knownIds.current.add(n.id));
        if (sound) playBeep();
        setNotice(`🔔 ${newOnes.length} ${t("admin.newBooking")}`);
      }
      setItems(next);
      if (!silent) setNotice("");
    } catch {}
  }

  useEffect(() => {
    const id = setInterval(() => refresh(true), 15000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sound]);

  const filtered = useMemo(() => items.filter((a) => {
    const matchStatus = filter === "all" || a.status === filter;
    const q = query.trim().toLowerCase();
    const matchQuery = !q || a.full_name.toLowerCase().includes(q) || a.phone.includes(q) || a.reference.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  }), [items, filter, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const a of filtered) {
      const arr = map.get(a.date) || [];
      arr.push(a);
      map.set(a.date, arr);
    }
    return Array.from(map.entries()).sort(([a],[b]) => a.localeCompare(b));
  }, [filtered]);

  async function api(url: string, options?: RequestInit) {
    const res = await fetch(url, options);
    if (res.status === 401) { router.push((process.env.NEXT_PUBLIC_ADMIN_PATH || "/ps-7k9v2q-access") + "/login"); router.refresh(); return null; }
    return res.json().catch(() => ({}));
  }

  async function markRead() {
    await api("/api/appointments/mark-read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    setItems(list => list.map(a => ({...a, is_read: true})));
    setLastSeenCount(0);
  }

  async function setStatus(id: number, status: Status) {
    setBusy(id);
    const data = await api(`/api/appointments/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (data?.appointment) setItems((list) => list.map((a) => (a.id === id ? { ...a, ...data.appointment } : a)));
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
    const data = await api("/api/blocked", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: blockDate, time: blockTime }) });
    if (data?.blocked) setBlocked(data.blocked);
    setBlockDate("");
  }

  async function removeBlock(id: number) {
    const data = await api(`/api/blocked?id=${id}`, { method: "DELETE" });
    if (data?.blocked) setBlocked(data.blocked);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push((process.env.NEXT_PUBLIC_ADMIN_PATH || "/ps-7k9v2q-access") + "/login");
    router.refresh();
  }

  async function loadImages(appointmentId: number) {
    setOpenPatient(appointmentId);
    setImages([]);
    const data = await api(`/api/admin/images?appointmentId=${appointmentId}`);
    if (data?.images) setImages(data.images);
  }

  async function uploadImage(e: React.FormEvent) {
    e.preventDefault();
    if (!openPatient || !imgFile) return;
    setImgBusy(true);
    const fd = new FormData();
    fd.append("appointmentId", String(openPatient));
    fd.append("kind", imgKind);
    fd.append("note", imgNote);
    fd.append("takenAt", imgDate);
    fd.append("file", imgFile);
    const res = await fetch("/api/admin/images", { method: "POST", body: fd });
    if (res.status === 401) { router.push((process.env.NEXT_PUBLIC_ADMIN_PATH || "/ps-7k9v2q-access") + "/login"); return; }
    const data = await res.json().catch(()=>({}));
    if (data?.image) setImages(list => [data.image, ...list]);
    setImgFile(null); setImgNote(""); setImgDate("");
    (document.getElementById("imgfile") as HTMLInputElement | null)?.value && ((document.getElementById("imgfile") as HTMLInputElement).value = "");
    setImgBusy(false);
  }

  async function deleteImage(id: number) {
    if (!window.confirm(t("admin.deleteImage") + "?")) return;
    await api(`/api/admin/images?id=${id}`, { method: "DELETE" });
    setImages(list => list.filter(i => i.id !== id));
  }

  const statusLabel: Record<Status, string> = { pending: t("track.pending"), confirmed: t("track.confirmed"), cancelled: t("track.cancelled"), completed: t("track.completed") };
  const filters: Array<{ id: "all" | Status; label: string }> = [
    { id: "all", label: t("admin.all") },
    { id: "pending", label: t("admin.pending") },
    { id: "confirmed", label: t("admin.confirmed") },
    { id: "cancelled", label: t("track.cancelled") },
    { id: "completed", label: t("track.completed") },
  ];
  const waBadge = (s?: string) => {
    const map: Record<string, string> = { sent: "bg-[#EAF8F0] text-[#1e9e5a]", failed: "bg-red-50 text-red-600", skipped: "bg-slate-100 text-slate-500", pending: "bg-brand-50 text-brand-700" };
    const label: Record<string, string> = { sent: t("admin.whatsappSent"), failed: t("admin.whatsappFailed"), skipped: t("admin.whatsappSkipped"), pending: t("admin.whatsappPending") };
    const k = s || "pending";
    return <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-black ${map[k] || map.pending}`}>WA: {label[k] || k}</span>;
  };

  return (
    <div className="min-h-screen bg-white py-8 sm:py-10">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-card">
              <Smile className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-black text-ink">{t("admin.dashboard")}</h1>
              <p className="text-xs font-bold text-ink/45">{clinic.name} · {t("admin.welcome")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setSound(s => !s)} className="btn-ghost !px-3 !py-2.5" title={t("admin.soundOn")}>{sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</button>
            <button onClick={() => refresh(false)} className="btn-ghost !px-4 !py-2.5 !text-xs">↻</button>
            <Link href="/" className="btn-ghost !px-4 !py-2.5 !text-xs">{t("common.backHome")}</Link>
            <button onClick={logout} className="btn-primary !px-4 !py-2.5 !text-xs !bg-[#25212A] !shadow-none hover:!bg-brand-900">
              <LogOut className="h-4 w-4" /> {t("admin.logout")}
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: CalendarCheck2, label: t("admin.total"), value: stats.total, color: "text-brand-700 bg-brand-50" },
            { icon: Bell, label: t("admin.newBookings"), value: unread, color: "text-brand-600 bg-brand-100" },
            { icon: Check, label: t("admin.confirmed"), value: stats.confirmed, color: "text-[#1e9e5a] bg-[#25D366]/10" },
            { icon: Clock3, label: t("admin.today"), value: stats.today, color: "text-brand-800 bg-brand-100" },
          ].map((s) => (
            <div key={s.label} className="card !p-5">
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}><s.icon className="h-5 w-5" /></span>
                <span className="text-3xl font-black text-ink" dir="ltr">{s.value}</span>
              </div>
              <div className="mt-3 text-xs font-bold text-ink/45">{s.label}</div>
            </div>
          ))}
        </div>

        {(notice || unread > 0) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-50 px-5 py-3 text-xs font-bold text-brand-800">
            <span>{notice || `🔔 ${unread} ${t("admin.newBookings")}`}</span>
            {unread > 0 && <button onClick={markRead} className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-brand-700 shadow-sm">{t("admin.markRead")}</button>}
          </div>
        )}

        <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="card !p-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-100 p-5">
              <h2 className="text-lg font-black text-ink">{t("admin.list")} <span className="ms-2 text-xs font-bold text-ink/35">({t("admin.groupByDay")})</span></h2>
              <div className="relative w-full sm:w-64">
                <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-500" />
                <input className="field !py-2.5 !ps-10 !text-xs" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("admin.search")} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-b border-brand-100 px-5 py-3">
              {filters.map((f) => (
                <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-full px-4 py-1.5 text-[11px] font-black transition ${filter === f.id ? "bg-brand-500 text-white" : "bg-brand-50 text-ink/55 hover:bg-brand-100"}`}>
                  {f.label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="p-12 text-center text-sm font-bold text-ink/40">{t("admin.empty")}</div>
            ) : (
              <div className="divide-y divide-brand-100">
                {grouped.map(([day, appts]) => (
                  <div key={day}>
                    <div className="sticky top-0 flex items-center justify-between bg-brand-50/80 px-5 py-3 backdrop-blur">
                      <div className="text-sm font-black text-brand-800">{formatDay(day, lang)}</div>
                      <div className="text-[11px] font-bold text-ink/40" dir="ltr">{day} · {appts.length}</div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[860px] text-start text-sm">
                        <tbody>
                          {appts.map((a) => {
                            const service = clinic.services.find((s) => s.id === a.service);
                            const waText = encodeURIComponent(`Hello ${a.full_name}, your appointment at ${clinic.name} is confirmed for ${a.date} at ${a.time}.`);
                            return (
                              <tr key={a.id} className={`border-t border-brand-100/70 transition hover:bg-brand-50/40 ${!a.is_read ? "bg-brand-50/30" : ""}`}>
                                <td className="px-5 py-4 w-[220px]">
                                  <div className="flex items-center gap-2">
                                    {!a.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" title={t("admin.newBooking")} />}
                                    <div>
                                      <div className="font-black text-ink">{a.full_name}</div>
                                      <div className="mt-0.5 text-[10px] font-bold text-ink/35" dir="ltr">{a.reference}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-3 py-4 text-xs font-bold text-ink/65">{service ? localized(service.name, lang) : a.service}</td>
                                <td className="px-3 py-4">
                                  <div className="flex items-center gap-1 text-[11px] font-black text-brand-600" dir="ltr"><Clock3 className="h-3 w-3" /> {a.time}</div>
                                  <div className="mt-1">{waBadge(a.whatsapp_status)}</div>
                                </td>
                                <td className="px-3 py-4">
                                  <a href={`tel:${a.phone}`} dir="ltr" className="flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"><Phone className="h-3 w-3" /> {a.phone}</a>
                                  {a.email && <a href={`mailto:${a.email}`} dir="ltr" className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-ink/40 hover:underline"><Mail className="h-3 w-3" /> {a.email}</a>}
                                </td>
                                <td className="px-3 py-4">
                                  <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-black ${statusStyles[a.status]}`}>{statusLabel[a.status]}</span>
                                  {a.notes && <div className="mt-1 max-w-[180px] truncate text-[10px] text-ink/35" title={a.notes}>{a.notes}</div>}
                                </td>
                                <td className="px-5 py-4">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {a.status !== "confirmed" && <button disabled={busy === a.id} onClick={() => setStatus(a.id, "confirmed")} title={t("admin.confirm")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#1e9e5a] hover:bg-[#25D366]/25 disabled:opacity-40"><Check className="h-4 w-4" /></button>}
                                    {a.status !== "completed" && <button disabled={busy === a.id} onClick={() => setStatus(a.id, "completed")} title={t("admin.complete")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 disabled:opacity-40"><CalendarCheck2 className="h-4 w-4" /></button>}
                                    {a.status !== "cancelled" && <button disabled={busy === a.id} onClick={() => setStatus(a.id, "cancelled")} title={t("admin.cancel")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-brand-600 hover:bg-brand-200 disabled:opacity-40"><X className="h-4 w-4" /></button>}
                                    <button onClick={() => loadImages(a.id)} title={t("admin.patientFile")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"><ImagePlus className="h-4 w-4" /></button>
                                    <a href={`https://wa.me/213${a.phone}?text=${waText}`} target="_blank" rel="noreferrer" title="WhatsApp" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#1e9e5a] hover:bg-[#25D366]/25"><MessageCircle className="h-4 w-4" /></a>
                                    <button disabled={busy === a.id} onClick={() => remove(a.id)} title={t("admin.delete")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="card">
              <h2 className="text-base font-black text-ink">{t("admin.blocked")}</h2>
              <p className="mt-1 text-[11px] font-medium leading-6 text-ink/45">{t("admin.blockedDesc")}</p>
              <form onSubmit={addBlock} className="mt-4 space-y-3">
                <input type="date" className="field !py-2.5 !text-xs" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} required />
                <input type="time" className="field !py-2.5 !text-xs" dir="ltr" value={blockTime} onChange={(e) => setBlockTime(e.target.value)} step="1800" required />
                <button type="submit" className="btn-primary w-full !py-2.5 !text-xs"><Plus className="h-4 w-4" /> {t("admin.blockAdd")}</button>
              </form>
              <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
                {blocked.length === 0 ? (
                  <p className="text-center text-[11px] font-bold text-ink/35">{t("admin.blockEmpty")}</p>
                ) : blocked.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-xl bg-brand-50/60 px-3 py-2 text-[11px] font-bold">
                    <span dir="ltr">{b.date} · {b.time}</span>
                    <button onClick={() => removeBlock(b.id)} className="text-red-400 hover:text-red-600"><X className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-brand-200 bg-brand-50 p-5">
              <div className="text-xs font-black text-brand-600">{t("contact.phone")}</div>
              <a href={`tel:${clinic.phoneRaw}`} dir="ltr" className="mt-1 block text-lg font-black text-ink">{clinic.phoneDisplay}</a>
              <p className="mt-3 text-[11px] font-semibold leading-6 text-ink/50">{t("admin.notify")}</p>
            </div>
          </div>
        </div>

        {openPatient && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#25212A]/40 p-0 sm:p-5">
            <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] bg-white p-5 sm:p-7 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-ink">{t("admin.patientFile")} / {t("admin.images")}</h3>
                  <p className="text-[11px] font-medium text-ink/45">{t("admin.imagesDesc")}</p>
                </div>
                <button onClick={() => setOpenPatient(null)} className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700"><X className="h-5 w-5" /></button>
              </div>

              <form onSubmit={uploadImage} className="mt-5 grid gap-3 rounded-3xl border border-brand-100 bg-brand-50/40 p-4 sm:grid-cols-2">
                <div>
                  <label className="label">{t("admin.imageType")}</label>
                  <select className="field" value={imgKind} onChange={e=>setImgKind(e.target.value as PatientImage["kind"])}>
                    <option value="clinical">{t("admin.clinical")}</option>
                    <option value="before">{t("admin.before")}</option>
                    <option value="after">{t("admin.after")}</option>
                    <option value="xray">{t("admin.xray")}</option>
                  </select>
                </div>
                <div>
                  <label className="label">{t("admin.imageDate")}</label>
                  <input type="date" className="field" value={imgDate} onChange={e=>setImgDate(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">{t("admin.imageNotes")}</label>
                  <input className="field" value={imgNote} onChange={e=>setImgNote(e.target.value)} placeholder={t("admin.imageNotes")} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">{t("admin.upload")} (JPG/PNG/WEBP, max 2MB)</label>
                  <input id="imgfile" type="file" accept="image/jpeg,image/png,image/webp" className="field !py-2.5" onChange={e=>setImgFile(e.target.files?.[0] || null)} required />
                </div>
                <div className="sm:col-span-2">
                  <button disabled={imgBusy || !imgFile} className="btn-primary !py-3">
                    {imgBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {t("admin.upload")}
                  </button>
                </div>
              </form>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {images.length === 0 ? (
                  <div className="text-sm font-bold text-ink/40">{t("admin.noImages")}</div>
                ) : images.map(img => (
                  <div key={img.id} className="overflow-hidden rounded-2xl border border-brand-100 bg-white">
                    <a href={`/api/admin/images/${img.id}`} target="_blank" rel="noreferrer" className="block bg-brand-50">
                      <img src={`/api/admin/images/${img.id}`} alt={img.file_name} className="h-40 w-full object-cover" loading="lazy" />
                    </a>
                    <div className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-black text-brand-700">{img.kind}</span>
                        <button onClick={()=>deleteImage(img.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <div className="mt-2 text-[11px] font-bold text-ink/70 break-words">{img.note || img.file_name}</div>
                      <div className="mt-1 text-[10px] text-ink/40" dir="ltr">{img.taken_at || img.created_at?.slice(0,10)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
