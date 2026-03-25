import type { Metadata } from "next";
import { FounderCard } from "@/components/about/FounderCard";
import { JourneyTimeline } from "@/components/about/JourneyTimeline";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getFounders, getJourneyMilestones } from "@/services/about.service";

export const metadata: Metadata = {
  title: "About",
  description:
    "Meet the founders of Mawj — Mohammad Soqar and Sham Alahmad. Our journey through healthcare tech, legal tech, AI, and beyond.",
  twitter: {
    card: "summary_large_image",
    title: "About | Mawj",
    description:
      "Meet the founders of Mawj — Mohammad Soqar and Sham Alahmad. Our journey through healthcare tech, legal tech, AI, and beyond.",
  },
};

// Hardcoded fallback data — used when Supabase is unavailable or returns empty
interface FounderData {
  name: string;
  nameAr?: string;
  title: string;
  titleAr?: string;
  bio: string;
  bioAr?: string;
  expertise: string[];
  photo?: string;
}

const FALLBACK_FOUNDERS: FounderData[] = [
  {
    name: "Mohammad Soqar",
    title: "Co-Founder & Lead Engineer",
    bio: "Full-stack developer, mobile developer, AI engineer, automation specialist, and UI/UX designer. Mohammad is the technical vision behind Mawj.",
    expertise: [
      "Full-Stack",
      "Mobile",
      "AI/ML",
      "Automation",
      "UI/UX",
    ],
    photo: undefined, // [PLACEHOLDER]
  },
  {
    name: "Sham Alahmad",
    title: "Co-Founder & AI Engineer",
    bio: "Computer engineer and AI engineer. Sham ensures AI is a foundational capability at Mawj, not just a feature.",
    expertise: ["AI/ML", "Computer Engineering", "Data Science", "NLP"],
    photo: undefined, // [PLACEHOLDER]
  },
];

// Hardcoded fallback — empty until milestones are added to CMS
const FALLBACK_MILESTONES: {
  year: string;
  title: string;
  description: string;
  sector: string;
}[] = [];

export default async function AboutPage() {
  let founders: FounderData[] = FALLBACK_FOUNDERS;
  let milestones = FALLBACK_MILESTONES;

  try {
    const dbFounders = await getFounders();
    if (dbFounders.length > 0) {
      founders = dbFounders.map((f) => ({
        name: f.name,
        nameAr: f.name_ar,
        title: f.title,
        titleAr: f.title_ar,
        bio: f.bio,
        bioAr: f.bio_ar,
        expertise: f.expertise,
        photo: f.photo,
      }));
    }
  } catch {
    // Fallback to hardcoded data
  }

  try {
    const dbMilestones = await getJourneyMilestones();
    if (dbMilestones.length > 0) {
      milestones = dbMilestones.map((m) => ({
        year: m.year,
        title: m.title,
        description: m.description,
        sector: m.sector,
      }));
    }
  } catch {
    // Fallback to hardcoded data
  }

  return (
    <div className="py-24 px-6 md:px-12">
      <div className="max-w-[1200px] mx-auto">
        {/* Founders */}
        <section className="mb-24">
          <SectionLabel>Who We Are</SectionLabel>
          <SectionTitle>The Founders</SectionTitle>
          <p className="text-mawj-text-secondary max-w-[600px] mb-12 leading-relaxed">
            Two engineers with complementary skills, building intelligent
            software across industries.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-[800px]">
            {founders.map((founder, i) => (
              <FounderCard key={founder.name} {...founder} index={i} />
            ))}
          </div>
        </section>

        {/* Journey */}
        <section>
          <SectionLabel>Our Journey</SectionLabel>
          <SectionTitle>Where We&apos;ve Been</SectionTitle>
          <p className="text-mawj-text-secondary max-w-[600px] mb-12 leading-relaxed">
            The sectors and industries we&apos;ve worked across — the experience
            that led to Mawj.
          </p>

          <JourneyTimeline milestones={milestones} />
        </section>
      </div>
    </div>
  );
}
