"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Smile, X } from "lucide-react";
import { clinic } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

const links = [
  { href: "/#about", key: "nav.about" },
  { href: "/#services", key: "nav.services" },
  { href: "/#media", key: "nav.media" },
  { href: "/#contact", key: "nav.contact" },
  { href: "/track", key: "nav.track" },
];

export default function SiteHeader() {
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-teal-900/5 bg-cream/85 shadow-sm backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="container-x flex h-[76px] items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-3">
          <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-teal-800 text-white shadow-card transition-transform group-hover:-rotate-6">
            <Smile className="h-6 w-6" strokeWidth={2.2} />
            <span className="absolute -end-1 -top-1 h-3 w-3 rounded-full border-2 border-cream bg-gold-400" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-black tracking-tight text-ink">{clinic.name}</span>
            <span className="block text-[10px] font-bold tracking-[0.18em] text-teal-600/80">
              {t("hero.badge").split("·")[0].trim().toUpperCase()}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm font-bold text-teal-900/70 transition hover:bg-teal-50 hover:text-teal-800"
            >
              {t(l.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Link href="/book" className="btn-primary !px-5 !py-2.5 text-xs sm:text-sm">
            <CalendarCheck className="h-4 w-4" />
            <span className="hidden sm:inline">{t("nav.book")}</span>
            <span className="sm:hidden">{t("hero.cta").slice(0, 12)}</span>
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-teal-900/10 bg-white text-teal-800 lg:hidden"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-teal-900/5 bg-cream/95 px-5 py-4 backdrop-blur-xl lg:hidden">
          <div className="container-x flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-bold text-teal-900/80 hover:bg-teal-50"
              >
                {t(l.key)}
              </Link>
            ))}
            <div className="mt-2 sm:hidden">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
