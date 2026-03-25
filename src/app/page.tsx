import { Hero } from "@/components/home/Hero";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { ProcessSection } from "@/components/home/ProcessSection";
import { ValueProps } from "@/components/home/ValueProps";
import { StatsSection } from "@/components/home/StatsSection";
import { FoundersMention } from "@/components/home/FoundersMention";
import { CtaBlock } from "@/components/home/CtaBlock";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesPreview />
      <FeaturedWork />
      <ProcessSection />
      <ValueProps />
      <StatsSection />
      <FoundersMention />
      <CtaBlock />
    </>
  );
}
