"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarCheck, Clock3, MessageCircle, Smile, Star } from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";

export default function Hero() {
  const { t, lang, dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-mist via-cream to-cream pt-32 pb-20 lg:pt-40 lg:pb-28">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="pointer-events-none absolute -start-40 top-10 h-[480px] w-[480px] rounded-full bg-teal-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -end-32 top-40 h-[420px] w-[420px] rounded-full bg-gold-300/25 blur-3xl" />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
        <div className="reveal">
          <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-teal-700/10 bg-white/70 px-4 py-2 text-[11px] font-black text-teal-800 shadow-sm backdrop-blur sm:text-xs">
            <span className="pulse-ring relative flex h-2.5 w-2.5 rounded-full bg-teal-500" />
            {t("hero.badge")}
          </div>

          <h1 className="text-[3.1rem] font-black leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-[5.2rem]">
            {t("hero.title1")}
            <br />
            <span className="gradient-text">{t("hero.title2")}</span>
            <span className="ms-2 inline-block text-gold-400">✦</span>
          </h1>

          <p className="mt-7 max-w-xl text-base font-medium leading-9 text-teal-950/60 sm:text-lg">
            {t("hero.desc")}
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/book" className="btn-primary">
              <CalendarCheck className="h-5 w-5" />
              {t("hero.cta")}
              <Arrow className="h-4 w-4" />
            </Link>
            <Link href="/#about" className="btn-ghost">
              <Smile className="h-5 w-5 text-teal-600" />
              {t("hero.cta2")}
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-bold text-teal-900/55 sm:text-sm">
            <span className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-300/40 text-gold-600">
                <Star className="h-3.5 w-3.5 fill-current" />
              </span>
              {t("hero.trust1")}
            </span>
            <span className="h-4 w-px bg-teal-900/10" />
            <span>{t("hero.trust2")}</span>
            <span className="h-4 w-px bg-teal-900/10" />
            <span className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-teal-500" />
              {t("hero.trust3")}
            </span>
          </div>
        </div>

        <div className="reveal delay-2 relative mx-auto w-full max-w-[520px]">
          <div className="hero-blob float-slow absolute inset-6 rounded-[45%_55%_60%_40%/45%_45%_55%_55%] opacity-90 blur-[2px]" />
          <div className="relative overflow-hidden rounded-[2.5rem] border-[6px] border-white bg-white shadow-soft">
            <img
              src="/images/clinic-avatar.jpg"
              alt={localized(clinic.specialty, lang)}
              className="h-[380px] w-full object-cover sm:h-[500px]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-6 pt-20 text-white">
              <p className="text-lg font-black sm:text-2xl">{t("footer.tagline")}</p>
              <p className="mt-1 text-xs font-semibold text-white/70" dir="ltr">
                {localized(clinic.address, lang)}
              </p>
            </div>
          </div>

          <div className="float-slower absolute -start-4 top-12 flex items-center gap-3 rounded-2xl border border-white bg-white/90 p-3 pe-5 shadow-card backdrop-blur sm:-start-10">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-300/50 text-gold-600">
              <Star className="h-5 w-5 fill-current" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-black" dir="ltr">{clinic.rating} / 5</span>
              <span className="block text-[10px] font-bold text-teal-900/45">{t("hero.trust2")}</span>
            </span>
          </div>

          <div className="float-slow absolute -end-3 bottom-16 flex items-center gap-3 rounded-2xl border border-white bg-white/90 p-3 shadow-card backdrop-blur sm:-end-8">
            <img src="/images/clinic-cover.jpg" alt="" className="h-11 w-11 rounded-xl object-cover" />
            <span className="leading-tight">
              <span className="block text-xs font-black text-teal-800">{t("hero.bookFree")}</span>
              <span className="block text-[10px] font-bold text-teal-900/45" dir="ltr">{clinic.phoneLocal}</span>
            </span>
          </div>

          <a
            href={`https://wa.me/${clinic.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-4 start-4 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-black text-white shadow-lg transition hover:scale-105"
          >
            <MessageCircle className="h-4 w-4" />
            {t("contact.whatsapp")}
          </a>
        </div>
      </div>
    </section>
  );
}
