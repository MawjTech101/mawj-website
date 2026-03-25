import type { Metadata } from "next";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { ServiceSection } from "@/components/services/ServiceSection";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Mawj offers consulting, custom project development, and SaaS products. Full-stack, mobile, AI, and automation.",
};

// [PLACEHOLDER] — Mohammad to write descriptions
const SERVICES = [
  {
    title: "Consulting & Freelancing",
    description: "Coming soon — description to be provided.",
    capabilities: [
      "Technical Architecture",
      "Code Review",
      "AI Strategy",
      "Team Augmentation",
      "Performance Optimization",
    ],
  },
  {
    title: "Custom Projects",
    description: "Coming soon — description to be provided.",
    capabilities: [
      "Web Applications",
      "Mobile Apps",
      "AI/ML Systems",
      "API Development",
      "Cloud Infrastructure",
    ],
  },
  {
    title: "Products & SaaS",
    description: "Coming soon — description to be provided.",
    capabilities: [
      "Product Design",
      "Full-Stack Development",
      "AI Integration",
      "Scalable Architecture",
      "Continuous Deployment",
    ],
  },
];

export default function ServicesPage() {
  return (
    <div className="py-24 px-6 md:px-12">
      <div className="max-w-[1200px] mx-auto">
        <SectionLabel>What We Do</SectionLabel>
        <SectionTitle>Our Services</SectionTitle>
        <p className="text-mawj-text-secondary max-w-[600px] mb-16 leading-relaxed">
          From technical consulting to full product builds — we engineer
          solutions that scale.
        </p>

        <div className="space-y-16">
          {SERVICES.map((service, i) => (
            <ServiceSection key={service.title} {...service} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
