import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Services from "@/components/Services";
import Media from "@/components/Media";
import Contact from "@/components/Contact";
import SiteFooter from "@/components/SiteFooter";

const marqueeWords = ["Perfect Smile", "✦", "Zéralda – Algeria", "✦", "ابتسامتك هي سر جمالك", "✦"];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <div className="overflow-hidden border-y border-brand-900/5 bg-brand-500 py-4 text-white">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center gap-10 pe-10 text-xs font-black tracking-wider">
                {marqueeWords.map((w, i) => <span key={`${copy}-${i}`} className={w === "✦" ? "text-brand-100" : ""}>{w}</span>)}
              </div>
            ))}
          </div>
        </div>
        <About />
        <Services />
        <Media />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
