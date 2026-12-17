"use client";

import { ExternalLink, Music2, Play } from "lucide-react";
import { clinic } from "@/lib/content";
import { localized, useLang } from "@/lib/i18n";

export default function Media() {
  const { t, lang } = useLang();

  return (
    <section id="media" className="relative overflow-hidden bg-[#25212A] py-24 text-white lg:py-32">
      <div className="pointer-events-none absolute -start-40 -top-40 h-[500px] w-[500px] rounded-full bg-brand-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -end-40 bottom-0 h-[500px] w-[500px] rounded-full bg-brand-400/10 blur-3xl" />

      <div className="container-x relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="eyebrow !border-brand-300/30 !bg-brand-400/10 !text-brand-200">{t("media.eyebrow")} ✦</span>
            <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl lg:text-[42px]">{t("media.title")}</h2>
            <p className="mt-4 max-w-xl text-sm font-medium leading-8 text-white/50">{t("media.desc")}</p>
          </div>
          <a
            href={clinic.social.tiktok}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-black text-white transition hover:border-brand-300/50 hover:bg-brand-400/10"
          >
            <Music2 className="h-4 w-4" /> {t("media.follow")} TikTok <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clinic.videos.map((v, i) => (
            <a
              key={v.id}
              href={`https://www.tiktok.com/@perfectosmiledenta1/video/${v.id}`}
              target="_blank"
              rel="noreferrer"
              className="group reveal block"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="relative aspect-[9/12] overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-brand-900/80 to-[#25212A] shadow-soft">
                <img src={v.image} alt="" className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-110 group-hover:opacity-100" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#25212A] via-[#25212A]/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-md transition group-hover:scale-110 group-hover:bg-white group-hover:text-brand-700">
                    <Play className="h-7 w-7 fill-current" />
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="text-sm font-black leading-7 text-white">{localized(v.title, lang)}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-white/60">
                    <span>@perfectosmiledenta1</span>
                    <span dir="ltr">♥ {v.likes}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-[11px] font-black text-brand-200/80 transition group-hover:text-brand-200">
                <Play className="h-3 w-3" /> {t("media.watch")}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
