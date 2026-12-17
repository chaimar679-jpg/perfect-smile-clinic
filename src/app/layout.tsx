import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { clinic } from "@/lib/content";

export const metadata: Metadata = {
  title: "Perfect Smile dental clinic | Zéralda – Algeria",
  description:
    "Perfect Smile dental clinic in Zéralda, Algeria. Book your dental appointment online and contact us directly on WhatsApp.",
  keywords: ["dentist Zeralda", "Perfect Smile dental clinic", "عيادة أسنان زرالدة", "clinique dentaire Zéralda"],
  openGraph: {
    title: "Perfect Smile dental clinic",
    description: "Your smile is your best accessory — Book your visit in Zéralda, Algeria.",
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
