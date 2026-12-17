"use client";

import { useLang, type Lang } from "@/lib/i18n";

const options: Array<{ id: Lang; label: string }> = [
  { id: "ar", label: "ع" },
  { id: "fr", label: "FR" },
  { id: "en", label: "EN" },
];

export default function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full p-1 ${dark ? "border border-white/15 bg-white/10" : "border border-brand-100 bg-brand-50/60"}`}
      aria-label="Language"
    >
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => setLang(o.id)}
          className={`min-w-8 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-all ${
            lang === o.id
              ? dark
                ? "bg-white text-brand-700 shadow"
                : "bg-brand-500 text-white shadow"
              : dark
                ? "text-white/70 hover:text-white"
                : "text-ink/50 hover:text-brand-700"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
