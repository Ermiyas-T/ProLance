// Public landing page — multi-section showcase linking to /register and /login.
// No fake metrics endpoints (Architecture.md §1.1).
import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { TrustStrip } from "@/components/landing/trust-strip";
import { HowItWorks } from "@/components/landing/how-it-works";
import { WhyProLance } from "@/components/landing/why-prolance";
import { CategoriesSection } from "@/components/landing/categories-section";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaFooter } from "@/components/landing/cta-footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <TrustStrip />
        <HowItWorks />
        <WhyProLance />
        <CategoriesSection />
        <FaqSection />
      </main>
      <CtaFooter />
    </div>
  );
}
