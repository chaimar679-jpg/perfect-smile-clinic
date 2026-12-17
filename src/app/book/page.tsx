import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PageIntro from "@/components/PageIntro";
import BookingForm from "@/components/BookingForm";
import { clinic } from "@/lib/content";

export default function BookPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-brand-100/50 via-white to-white pt-28 pb-24">
        <div className="pointer-events-none absolute -start-40 top-0 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -end-32 top-40 h-80 w-80 rounded-full bg-brand-100/70 blur-3xl" />
        <div className="container-x relative">
          <PageIntro kind="book" />
          <BookingForm />
          <div className="mt-8 text-center">
            <p className="text-xs font-bold text-ink/45">أو اتصل بنا مباشرة / Contact us</p>
            <a href={`tel:${clinic.phoneRaw}`} dir="ltr" className="mt-1 inline-flex items-center gap-2 text-lg font-black text-brand-700 hover:underline">
              <CalendarCheck className="h-4 w-4" /> {clinic.phoneDisplay}
            </a>
            <div className="mt-2 text-[11px] font-semibold text-ink/45" dir="ltr">
              <a href={clinic.mapsUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">{clinic.address.en}</a>
            </div>
            <div className="mt-3 text-[11px] font-semibold text-ink/35">
              <Link href="/track" className="underline underline-offset-4">تتبع موعدك / Track</Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
