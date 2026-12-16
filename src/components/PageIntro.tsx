"use client";

import Link from "next/link";
import { ArrowLeft, CalendarCheck, Clock3, MapPin, Search, ShieldCheck } from "lucide-react";
import { clinic } from "@/lib/content";
import { useLang } from "@/lib/i18n";

export default function PageIntro({ kind }: { kind: "book" | "track" }) {
  const { t, dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowLeft;
  const isBook = kind === "book";

  return (
    <>
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-black text-teal-700 hover:underline">
        <Arrow className="h-4 w-4" /> {t("common.backHome")}
      </Link>
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="eyebrow">
          {isBook ? t("book.eyebrow") : <><Search className="h-3 w-3" /> {t("track.eyebrow")}</>} ✦
        </span>
        <h1 className="mt-2 text-4xl font-black leading-tight text-ink sm:text-5xl">
          {isBook ? t("book.title") : t("track.title")}
        </h1>
        <p className="mt-4 text-sm font-medium leading-8 text-teal-950/55">
          {isBook ? t("book.desc") : t("track.desc")}
        </p>
        {isBook && (
          <>
            <div className="mt-6 flex flex-wrap justify-center gap-3 text-[11px] font-bold text-teal-800">
              <span className="flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-2 shadow-sm"><Clock3 className="h-3.5 w-3.5 text-teal-500" /> 09:00 — 22:00</span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-2 shadow-sm"><MapPin className="h-3.5 w-3.5 text-teal-500" /> Zéralda</span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-2 shadow-sm"><ShieldCheck className="h-3.5 w-3.5 text-teal-500" /> 1 / 3</span>
            </div>
            <div className="mt-5">
              <p className="text-xs font-bold text-teal-900/45">{t("book.callUs")}</p>
              <a href={`tel:${clinic.phoneRaw}`} dir="ltr" className="mt-1 inline-flex items-center gap-2 text-lg font-black text-teal-800 hover:underline">
                <CalendarCheck className="h-4 w-4" /> {clinic.phoneDisplay}
              </a>
              <div className="mt-2 text-[11px] font-semibold text-teal-900/35">
                <Link href="/track" className="underline underline-offset-4">{t("nav.track")}</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
