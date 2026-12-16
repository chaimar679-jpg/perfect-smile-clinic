"use client";

import Link from "next/link";
import { AlignCenter, ArrowLeft, ArrowRight, Baby, Brush, CircleDot, ShieldCheck, Sparkles } from "lucide-react";
import { clinic, type Service } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";

const icons = {
  sparkles: Sparkles,
  brush: Brush,
  implant: CircleDot,
  align: AlignCenter,
  shield: ShieldCheck,
  baby: Baby,
} satisfies Record<Service["icon"], React.ComponentType<{ className?: string }>>;

export default function Services() {
  const { t, lang, dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section id="services" className="relative bg-cream py-24 lg:py-32">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">{t("services.eyebrow")} ✦</span>
          <h2 className="section-title mt-2">{t("services.title")}</h2>
          <p className="mt-4 text-sm font-medium leading-8 text-teal-950/55">{t("services.desc")}</p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clinic.services.map((s, i) => {
            const Icon = icons[s.icon];
            return (
              <Link
                href={`/book?service=${s.id}`}
                key={s.id}
                className="group card reveal"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="mb-6 flex items-start justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-teal-100 text-teal-700 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:from-teal-600 group-hover:to-teal-800 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="text-[11px] font-black text-gold-500/70" dir="ltr">0{i + 1}</span>
                </div>
                <h3 className="text-lg font-black text-ink">{localized(s.name, lang)}</h3>
                <p className="mt-3 text-[13px] font-medium leading-7 text-teal-950/50">{localized(s.desc, lang)}</p>
                <div className="mt-6 flex items-center gap-2 text-xs font-black text-teal-700 opacity-0 transition-all group-hover:opacity-100">
                  {t("services.more")} <Arrow className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
