"use client";

import { useState, type ReactNode } from "react";
import { ClosingSection } from "@/app/components/ClosingSection";
import { FaqSection } from "@/app/components/FaqSection";
import { Footer } from "@/app/components/Footer";
import { HeroSection } from "@/app/components/HeroSection";
import { InstallSection } from "@/app/components/InstallSection";
import { Navbar } from "@/app/components/Navbar";
import { NoticeDialog } from "@/app/components/NoticeDialog";
import { PricingSection } from "@/app/components/PricingSection";
import type { NoticeKind } from "@/app/lib/config";

export function LandingPageClient({
  tickerSlot,
  featuresSlot,
  howItWorksSlot,
}: {
  tickerSlot: ReactNode;
  featuresSlot: ReactNode;
  howItWorksSlot: ReactNode;
}) {
  const [notice, setNotice] = useState<NoticeKind | null>(null);

  return (
    <>
      <Navbar onDownloadUnavailable={() => setNotice("download")} />
      <main>
        <HeroSection onDownloadUnavailable={() => setNotice("download")} />
        {tickerSlot}
        {featuresSlot}
        {howItWorksSlot}
        <PricingSection />
        <InstallSection onDownloadUnavailable={() => setNotice("download")} />
        <FaqSection />
        <ClosingSection onDownloadUnavailable={() => setNotice("download")} />
      </main>
      <Footer onOpenNotice={setNotice} />
      <NoticeDialog notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
