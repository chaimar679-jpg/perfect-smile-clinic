"use client";

import Link from "next/link";
import { Facebook, Instagram, MapPin, Music2, Phone, Smile } from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export default function SiteFooter() {
  const { t, lang } = useLang();
  return (
    <footer className="relative overflow-hidden bg-ink pt-16 text-white">
      <div className="pointer-events-none absolute -start-24 -top-40 h-96 w-96 rounded-full bg-teal-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -end-20 bottom-0 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="container-x relative grid gap-10 pb-10 md:grid-cols-3">
        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-gold-300">
              <Smile className="h-6 w-6" />
            </span>
            <div>
              <div className="text-xl font-black">{clinic.name}</div>
              <div className="text-[11px] font-semibold text-white/50">{localized(clinic.specialty, lang)}</div>
            </div>
          </div>
          <p className="max-w-xs text-sm leading-8 text-white/60">{t("footer.tagline")}</p>
          <div className="mt-5 flex gap-2">
            {[
              { href: clinic.social.facebook, icon: Facebook, label: "Facebook" },
              { href: clinic.social.instagram, icon: Instagram, label: "Instagram" },
              { href: clinic.social.tiktok, icon: Music2, label: "TikTok" },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:border-gold-400/50 hover:bg-gold-400/15 hover:text-gold-300"
              >
                <s.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-black text-gold-300">{t("footer.quick")}</h3>
          <div className="grid gap-3 text-sm text-white/60">
            <Link href="/" className="hover:text-white">{t("nav.home")}</Link>
            <Link href="/#about" className="hover:text-white">{t("nav.about")}</Link>
            <Link href="/#services" className="hover:text-white">{t("nav.services")}</Link>
            <Link href="/book" className="hover:text-white">{t("nav.book")}</Link>
            <Link href="/track" className="hover:text-white">{t("nav.track")}</Link>
            <Link href="/admin" className="hover:text-white">{t("nav.admin")}</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-black text-gold-300">{t("contact.title")}</h3>
          <div className="space-y-4 text-sm text-white/60">
            <p className="flex gap-3 leading-7">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-400" />
              {localized(clinic.address, lang)}
            </p>
            <a href={`tel:${clinic.phoneRaw}`} className="flex gap-3 hover:text-white" dir="ltr">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" />
              {clinic.phoneDisplay}
            </a>
          </div>
          <div className="mt-5"><LanguageSwitcher dark /></div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-5 text-[11px] text-white/40">
          <span>© {new Date().getFullYear()} {clinic.name}. {t("footer.rights")}.</span>
          <span>Zéralda · Alger, Algérie</span>
        </div>
      </div>
    </footer>
  );
}
