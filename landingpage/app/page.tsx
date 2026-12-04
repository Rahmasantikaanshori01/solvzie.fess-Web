import { FeaturesSection } from "@/app/components/FeaturesSection";
import { HowItWorksSection } from "@/app/components/HowItWorksSection";
import { LandingPageClient } from "@/app/components/LandingPageClient";
import { TickerSection } from "@/app/components/TickerSection";

export default function Home() {
  return (
    <LandingPageClient
      tickerSlot={<TickerSection />}
      featuresSlot={<FeaturesSection />}
      howItWorksSlot={<HowItWorksSection />}
    />
  );
}
