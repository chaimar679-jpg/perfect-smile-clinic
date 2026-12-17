"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck, Smile } from "lucide-react";
import { clinic } from "@/lib/content";
import { useLang } from "@/lib/i18n";

export default function AdminLogin() {
  const { t, dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const adminPath = (process.env.NEXT_PUBLIC_ADMIN_PATH || "/ps-7k9v2q-access").replace(/\/+$/, "");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, code }),
      });
      if (res.ok) {
        router.push(adminPath);
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error === "too_many_attempts" ? (t("admin.loginError") + " (too many attempts)") : t("admin.loginError"));
      }
    } catch {
      setError(t("admin.loginError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-100/60 via-white to-brand-50/40 px-5 py-16">
      <div className="pointer-events-none absolute -start-32 -top-32 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -end-32 bottom-0 h-96 w-96 rounded-full bg-brand-100/60 blur-3xl" />
      <div className="card relative w-full max-w-md !p-9">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-black text-brand-700 hover:underline">
          <Arrow className="h-4 w-4" /> {t("common.backHome")}
        </Link>
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-card">
          <Smile className="h-8 w-8" />
        </div>
        <h1 className="text-center text-2xl font-black text-ink">{t("admin.loginTitle")}</h1>
        <p className="mt-2 text-center text-sm font-medium text-ink/50">{t("admin.loginDesc")}</p>
        <div className="mt-4 text-center text-xs font-black text-brand-700">{clinic.name}</div>

        <form onSubmit={submit} className="mt-8">
          <label className="label">{t("admin.password")}</label>
          <div className="relative">
            <LockKeyhole className="absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-500" />
            <input type="password" className="field !ps-11" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
          </div>
          <div className="mt-4">
            <label className="label">2FA (if enabled)</label>
            <input className="field" dir="ltr" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" />
          </div>
          {error && <p className="mt-3 text-sm font-bold text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full !py-4">
            {loading ? t("admin.signing") : t("admin.signIn")} <Arrow className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-6 flex items-center justify-center gap-2 text-[11px] font-semibold text-ink/40">
          <ShieldCheck className="h-3.5 w-3.5" /> {t("book.privacy")}
        </p>
      </div>
    </div>
  );
}
