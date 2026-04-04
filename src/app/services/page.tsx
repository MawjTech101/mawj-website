import type { Metadata } from "next";
import { ServicesContent } from "@/components/services/ServicesContent";
import { getServices } from "@/services/services.service";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Mawj offers consulting, custom project development, and SaaS products. Full-stack, mobile, AI, and automation.",
  twitter: {
    card: "summary_large_image",
    title: "Services | Mawj",
    description:
      "Mawj offers consulting, custom project development, and SaaS products. Full-stack, mobile, AI, and automation.",
  },
};

// Hardcoded fallback data -- used when Supabase is unavailable or returns empty
const FALLBACK_SERVICES = [
  {
    title: "Consulting & Freelancing",
    description:
      "We embed senior engineers into your team to solve hard problems fast. Architecture reviews, AI strategy, code audits, and hands-on pairing -- whatever you need to move forward with confidence.",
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
    description:
      "End-to-end development for businesses that need bespoke digital systems. We handle everything from product design to cloud deployment -- web apps, mobile apps, AI/ML pipelines, and complex integrations.",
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
    description:
      "We design, build, and launch market-ready software products. From zero-to-one MVPs to scaling existing platforms -- our team covers product design, full-stack engineering, AI integration, and continuous deployment.",
    capabilities: [
      "Product Design",
      "Full-Stack Development",
      "AI Integration",
      "Scalable Architecture",
      "Continuous Deployment",
    ],
  },
];

export default async function ServicesPage() {
  let services = FALLBACK_SERVICES;
  try {
    const dbServices = await getServices();
    if (dbServices.length > 0) {
      services = dbServices.map((s) => ({
        title: s.title,
        title_ar: s.title_ar,
        description: s.description,
        description_ar: s.description_ar,
        capabilities: s.capabilities,
      }));
    }
  } catch {
    // Fallback to hardcoded data
  }

  return <ServicesContent services={services} />;
}
