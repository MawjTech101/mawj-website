import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";
import { MissionSection } from "@/components/about/MissionSection";
import { FounderCard } from "@/components/about/FounderCard";
import { JourneyTimeline } from "@/components/about/JourneyTimeline";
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
    nameAr: "محمد صقر",
    title: "Co-Founder & Lead Engineer",
    titleAr: "شريك مؤسس ومهندس رئيسي",
    bio: "Full-stack developer, mobile developer, AI engineer, automation specialist, and UI/UX designer. Mohammad is the technical vision behind Mawj.",
    bioAr: "مطور متكامل، مطور تطبيقات جوال، مهندس ذكاء اصطناعي، متخصص في الأتمتة، ومصمم واجهات. محمد هو الرؤية التقنية وراء موج.",
    expertise: [
      "Full-Stack",
      "Mobile",
      "AI/ML",
      "Automation",
      "UI/UX",
    ],
    photo: "https://izoqmhazkczvyuokzafg.supabase.co/storage/v1/object/public/mawj_storage/images/team/mohammad-ahmad.jpg",
  },
  {
    name: "Sham Alahmad",
    nameAr: "شام الأحمد",
    title: "Co-Founder & AI Engineer",
    titleAr: "شريكة مؤسسة ومهندسة ذكاء اصطناعي",
    bio: "Computer engineer and AI engineer. Sham ensures AI is a foundational capability at Mawj, not just a feature.",
    bioAr: "مهندسة حاسوب ومهندسة ذكاء اصطناعي. شام تضمن أن الذكاء الاصطناعي قدرة أساسية في موج، وليس مجرد ميزة.",
    expertise: ["AI/ML", "Computer Engineering", "Data Science", "NLP"],
    photo: "https://izoqmhazkczvyuokzafg.supabase.co/storage/v1/object/public/mawj_storage/images/team/sham-alahmad.jpeg",
  },
];

const FALLBACK_MILESTONES: {
  year: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  sector: string;
  sectorAr?: string;
  image?: string;
}[] = [
  {
    year: "2024",
    title: "snowLEX — AI Legal Research",
    titleAr: "سنوليكس — البحث القانوني بالذكاء الاصطناعي",
    description:
      "Built an AI-powered legal research platform indexing 2M+ Finnish and EU legal documents with zero-hallucination citation enforcement.",
    descriptionAr:
      "بناء منصة بحث قانوني بالذكاء الاصطناعي تفهرس أكثر من 2 مليون وثيقة قانونية فنلندية وأوروبية.",
    sector: "Legal Tech",
    sectorAr: "التقنية القانونية",
    image: "https://izoqmhazkczvyuokzafg.supabase.co/storage/v1/object/public/mawj_storage/images/portfolio/snowlex/snowlex-logo.png",
  },
  {
    year: "2025",
    title: "RMTS in Teknofest — Health Technologies",
    titleAr: "تكنوفست — تقنيات الصحة",
    description:
      "RMTS ranked 8th out of 13,000+ projects at Teknofest in the Health Technologies category, validating the system in a national innovation competition.",
    descriptionAr:
      "حصل نظام RMTS على المركز الثامن من بين أكثر من 13,000 مشروع في تكنوفست في فئة تقنيات الصحة.",
    sector: "Healthcare",
    sectorAr: "الرعاية الصحية",
    image: "https://izoqmhazkczvyuokzafg.supabase.co/storage/v1/object/public/mawj_storage/images/journey/teknofest.png",
  },
  {
    year: "2026",
    title: "Mawj Founded",
    titleAr: "تأسيس موج",
    description:
      "Mohammad and Sham founded Mawj to build intelligent software across industries, combining their experience in AI, healthcare, and legal tech.",
    descriptionAr:
      "أسس محمد وشام شركة موج لبناء برمجيات ذكية عبر الصناعات المختلفة.",
    sector: "Company",
    sectorAr: "شركة",
    image: "https://izoqmhazkczvyuokzafg.supabase.co/storage/v1/object/public/mawj_storage/images/logo/mawj.png",
  },
];

export default async function AboutPage() {
  let founders: FounderData[] = FALLBACK_FOUNDERS;
  let milestones = FALLBACK_MILESTONES;

  try {
    const dbFounders = await getFounders();
    if (dbFounders.length > 0) {
      founders = dbFounders.map((f, i) => ({
        name: f.name,
        nameAr: f.name_ar,
        title: f.title,
        titleAr: f.title_ar,
        bio: f.bio,
        bioAr: f.bio_ar,
        expertise: f.expertise,
        photo: f.photo || FALLBACK_FOUNDERS[i]?.photo,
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
    <div>
      {/* Hero */}
      <AboutHero />

      {/* Mission pillars -- open layout, no cards */}
      <MissionSection />

      {/* Thin divider */}
      <div className="max-w-[1100px] mx-auto px-6 md:px-12">
        <div className="h-px bg-gradient-to-r from-transparent via-mawj-dark-border/40 to-transparent" />
      </div>

      {/* Founders -- open flowing layout */}
      <section className="py-32 px-6 md:px-12">
        <div className="max-w-[1100px] mx-auto">
          <div className="mb-20">
            <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-6 block">
              Who We Are
            </span>
            <h2 className="font-display font-bold text-[clamp(32px,5vw,52px)] leading-[1.1] mb-5">
              The Founders
            </h2>
            <p className="text-mawj-text-secondary text-lg leading-relaxed max-w-[500px]">
              Two engineers with complementary skills, building intelligent
              software across industries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-20 max-w-[900px]">
            {founders.map((founder, i) => (
              <FounderCard key={founder.name} {...founder} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Thin divider */}
      <div className="max-w-[1100px] mx-auto px-6 md:px-12">
        <div className="h-px bg-gradient-to-r from-transparent via-mawj-dark-border/40 to-transparent" />
      </div>

      {/* Journey */}
      <section className="py-32 px-6 md:px-12">
        <div className="max-w-[1100px] mx-auto">
          <div className="mb-20">
            <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-6 block">
              Our Journey
            </span>
            <h2 className="font-display font-bold text-[clamp(32px,5vw,52px)] leading-[1.1] mb-5">
              Where We&apos;ve Been
            </h2>
            <p className="text-mawj-text-secondary text-lg leading-relaxed max-w-[500px]">
              The sectors and industries we&apos;ve worked across — the experience
              that led to Mawj.
            </p>
          </div>

          <JourneyTimeline milestones={milestones} />
        </div>
      </section>
    </div>
  );
}
