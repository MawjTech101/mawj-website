"use client";

import { Hero } from "@/components/home/Hero";
import { TrustStrip } from "@/components/home/TrustStrip";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { ProjectShowcase } from "@/components/home/ProjectShowcase";
import { ProcessSection } from "@/components/home/ProcessSection";
import { Testimonial } from "@/components/home/Testimonial";
import { ValueProps } from "@/components/home/ValueProps";
import { StatsSection } from "@/components/home/StatsSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <ServicesPreview />
      <ProjectShowcase />
      <Testimonial />
      <ProcessSection />
      <ValueProps />
      <StatsSection />
    </>
  );
}
