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
      <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-mist via-cream to-cream pt-28 pb-24">
        <div className="pointer-events-none absolute -start-40 top-0 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -end-32 top-40 h-80 w-80 rounded-full bg-gold-300/25 blur-3xl" />
        <div className="container-x relative">
          <PageIntro kind="book" />
          <BookingForm />
          <div className="mt-8 text-center">
            <p className="text-xs font-bold text-teal-900/45">أو اتصل بنا مباشرة</p>
            <a href={`tel:${clinic.phoneRaw}`} dir="ltr" className="mt-1 inline-flex items-center gap-2 text-lg font-black text-teal-800 hover:underline">
              <CalendarCheck className="h-4 w-4" /> {clinic.phoneDisplay}
            </a>
            <div className="mt-3 text-[11px] font-semibold text-teal-900/35">
              <Link href="/track" className="underline underline-offset-4">تتبع موعدك</Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
