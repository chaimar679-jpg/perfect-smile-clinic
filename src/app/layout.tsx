import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Perfect Smile | عيادة طب الأسنان — زرالدة",
  description:
    "عيادة بيرفكت سمايل لطب الأسنان بزرالدة، الجزائر. احجز موعدك أونلاين، تابع حالته، وتواصل معنا مباشرة.",
  keywords: ["طبيب اسنان", "زرالدة", "Perfect Smile", "حجز موعد", "clinique dentaire"],
  openGraph: {
    title: "Perfect Smile Dental Clinic",
    description: "ابتسامتك هي سر جمالك — احجز موعدك الآن",
    type: "website",
    locale: "ar_DZ",
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const saved = (await cookies()).get("clinic-lang")?.value;
  const lang = saved === "fr" || saved === "en" ? saved : "ar";
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
