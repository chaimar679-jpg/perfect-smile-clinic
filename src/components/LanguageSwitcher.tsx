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
      className={`inline-flex items-center gap-0.5 rounded-full p-1 ${dark ? "border border-white/15 bg-white/10" : "border border-teal-900/10 bg-cream"}`}
      aria-label="Language"
    >
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => setLang(o.id)}
          className={`min-w-8 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-all ${
            lang === o.id
              ? dark
                ? "bg-white text-teal-800 shadow"
                : "bg-teal-700 text-white shadow"
              : dark
                ? "text-white/70 hover:text-white"
                : "text-teal-900/50 hover:text-teal-800"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
