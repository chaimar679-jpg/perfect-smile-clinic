"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, HeartHandshake, ShieldCheck, Star } from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";

export default function About() {
  const { t, lang, dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section id="about" className="relative overflow-hidden bg-white py-24 lg:py-32">
      <div className="pointer-events-none absolute -end-32 top-0 h-96 w-96 rounded-full bg-brand-100/70 blur-3xl" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="relative overflow-hidden rounded-[2.5rem] shadow-soft">
            <img src="/images/clinic-cover.jpg" alt={localized(clinic.specialty, lang)} className="h-[330px] w-full object-cover sm:h-[460px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#25212A]/55 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-6 -end-2 w-48 rounded-3xl border border-white bg-white/95 p-5 shadow-card backdrop-blur sm:-end-8">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Award className="h-5 w-5" />
            </div>
            <div className="text-2xl font-black text-ink" dir="ltr">{clinic.rating}<span className="text-sm text-brand-500"> ★</span></div>
            <div className="mt-1 text-[11px] font-bold text-ink/45">{clinic.reviews} {t("hero.trust2")}</div>
          </div>
          <div className="absolute -start-2 -top-5 rotate-[-6deg] rounded-2xl bg-brand-500/90 px-5 py-3 text-xs font-black text-white shadow-card sm:-start-6">
            {localized(clinic.tagline, lang)}
          </div>
        </div>

        <div className="reveal">
          <span className="eyebrow">{t("about.eyebrow")} ✦</span>
          <h2 className="section-title mt-2">{t("about.title")}</h2>
          <div className="mt-7 space-y-5 text-[15px] font-medium leading-9 text-ink/60">
            {clinic.about[lang].map((p, i) => <p key={i}>{p}</p>)}
          </div>

          <div className="mt-9 grid gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, value: "100%", label: t("about.stat1") },
              { icon: HeartHandshake, value: "+5K", label: t("about.stat2") },
              { icon: Star, value: "6", label: t("about.stat3") },
            ].map((s) => (
              <div key={s.label} className="rounded-3xl border border-brand-100 bg-brand-50/60 p-5 text-center">
                <s.icon className="mx-auto mb-3 h-5 w-5 text-brand-500" />
                <div className="text-xl font-black text-ink" dir="ltr">{s.value}</div>
                <div className="mt-1 text-[10px] font-bold leading-5 text-ink/45">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link href="/book" className="btn-primary">
              {t("hero.cta")} <Arrow className="h-4 w-4" />
            </Link>
            <a href={clinic.mapsUrl} target="_blank" rel="noreferrer" className="text-sm font-extrabold text-brand-700 underline decoration-brand-300 decoration-2 underline-offset-4">
              {t("contact.map")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
