"use client";

import Link from "next/link";
import { Clock3, Facebook, Instagram, MapPin, MessageCircle, Music2, Phone } from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";

export default function Contact() {
  const { t, lang } = useLang();

  const cards = [
    { icon: MapPin, label: t("contact.address"), value: localized(clinic.address, lang), href: clinic.mapsUrl, dir: undefined },
    { icon: Clock3, label: t("contact.hours"), value: localized(clinic.hours, lang), href: undefined, dir: undefined },
    { icon: Phone, label: t("contact.phone"), value: clinic.phoneDisplay, href: `tel:${clinic.phoneRaw}`, dir: "ltr" as const },
  ];

  return (
    <section id="contact" className="relative bg-white py-24 lg:py-32">
      <div className="container-x grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <span className="eyebrow">{t("contact.eyebrow")} ✦</span>
          <h2 className="section-title mt-2">{t("contact.title")}</h2>
          <p className="mt-4 max-w-md text-sm font-medium leading-8 text-ink/55">{t("contact.desc")}</p>

          <div className="mt-8 space-y-3">
            {cards.map((c) => (
              <div key={c.label} className="flex items-start gap-4 rounded-3xl border border-brand-100 bg-brand-50/50 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm">
                  <c.icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[11px] font-black text-brand-600/70">{c.label}</div>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noreferrer" dir={c.dir} className="mt-1 block text-sm font-bold leading-7 text-ink hover:text-brand-600">
                      {c.value}
                    </a>
                  ) : (
                    <div className="mt-1 text-sm font-bold leading-7 text-ink">{c.value}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${clinic.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary !bg-[#25D366] !shadow-none hover:!bg-[#1ebe5d]"
            >
              <MessageCircle className="h-5 w-5" /> {t("contact.whatsapp")}
            </a>
            <Link href="/book" className="btn-ghost">{t("hero.cta")}</Link>
          </div>
        </div>

        <div className="relative min-h-[360px] overflow-hidden rounded-[2.5rem] border border-brand-100 bg-brand-50/40 shadow-card">
          <iframe
            title="Google Maps"
            src={`https://www.google.com/maps?q=${encodeURIComponent("Perfect Smile dental clinic Zéralda Algeria")}&output=embed`}
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="absolute bottom-4 start-4 flex gap-2 rounded-full bg-white/90 p-1.5 shadow-card backdrop-blur">
            {[
              { href: clinic.social.facebook, icon: Facebook },
              { href: clinic.social.instagram, icon: Instagram },
              { href: clinic.social.tiktok, icon: Music2 },
            ].map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full text-brand-600 transition hover:bg-brand-50">
                <s.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
