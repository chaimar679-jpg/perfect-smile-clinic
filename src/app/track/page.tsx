import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PageIntro from "@/components/PageIntro";
import TrackForm from "@/components/TrackForm";

export default function TrackPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-brand-100/50 via-white to-white pt-28 pb-24">
        <div className="pointer-events-none absolute -start-40 top-0 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="container-x relative">
          <PageIntro kind="track" />
          <TrackForm />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
