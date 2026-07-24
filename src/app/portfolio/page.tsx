import type { Metadata } from "next";
import { PortfolioHero } from "@/components/portfolio/PortfolioHero";
import { ProjectGrid } from "@/components/portfolio/ProjectGrid";
import { getProjects } from "@/services/portfolio.service";
import type { Project } from "@/lib/types";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Case studies and products built by Mawj: AI platforms, mobile apps, web systems, and more.",
  twitter: {
    card: "summary_large_image",
    title: "Portfolio | Mawj",
    description:
      "Case studies and products built by Mawj: AI platforms, mobile apps, web systems, and more.",
  },
};

// Hardcoded fallback data — used when Supabase is unavailable or returns empty
const FALLBACK_PROJECTS: Project[] = [
  {
    id: "VfbrLjOFT6ZBVzmH1fec",
    slug: "snowlex",
    title: "snowLEX: AI Legal Research Platform",
    title_ar: "",
    short_description:
      "A legally reliable AI research platform combining large-scale vector search with a purpose-built legal dashboard for real-world legal workflows.",
    short_description_ar: "",
    long_description:
      "snowLEX was built to solve two deeply connected problems in modern legal technology: the unreliability of generic AI in legal reasoning, and the lack of usable, modern interfaces for AI-powered legal research.\n\nThe platform enables lawyers and researchers to interact with AI through a structured dashboard: managing chats, uploading legal documents, reviewing citations, and navigating sources with full transparency.",
    long_description_ar: "",
    challenge:
      "The core challenge was engineering both intelligence and usability at scale. Over 1.5 million EU legal documents were statistically overpowering Finnish national statutes, causing incorrect prioritization in search results.",
    challenge_ar: "",
    features:
      "Hybrid search engine indexing 2M+ legal vectors\nRAG pipeline with strict source verification\nZero-hallucination citation enforcement\nFull-featured Next.js legal dashboard\nMulti-chat system with session persistence\nDocument upload & analysis (PDFs)\nMetadata-aware filtering (jurisdiction, year, authority)\nLocal LLM inference via Ollama for privacy",
    features_ar: "",
    results: "",
    results_ar: "",
    impact:
      "90% reduction in legal research time\n2M+ legal documents embedded and indexed\n100% citation-backed answers\nFull-featured legal research dashboard adopted for real workflows",
    impact_ar: "",
    thumbnail: "/images/projects/snowlex-logo.png",
    home_image: "",
    images: [],
    logo: "",
    color: "#14BFDB",
    tech_stack: [
      "Next.js",
      "TypeScript",
      "Python",
      "FastAPI",
      "Qdrant",
      "Ollama",
      "Firebase",
      "Google Cloud",
    ],
    categories: ["AI", "Web"],
    project_type: "case-study",
    project_link: "https://snowlex.fi",
    journey: [
      {
        title: "Legal Research & Feasibility Study",
        description:
          "Extensive research on legal data availability, formats, and why generic AI fails in legal contexts.",
      },
      {
        title: "MVP Architecture & Early Prototyping",
        description:
          "Basic RAG pipeline to test retrieval quality for legal queries.",
      },
      {
        title: "Embedding Pipeline & Vectorization",
        description:
          "Large-scale embedding pipeline for 2M+ legal documents from Finlex and EUR-Lex.",
      },
      {
        title: "Experimental Interface (Streamlit)",
        description:
          "Rapid testing and validation of legal queries and citation behavior.",
      },
      {
        title: "Transition to Full Web Platform",
        description:
          "Professional Next.js legal dashboard with chat-based research workflows.",
      },
      {
        title: "Large-Scale Data Expansion",
        description:
          "Dataset expanded to 2M+ documents with refined retrieval and zero-hallucination enforcement.",
      },
    ],
    order: 1,
    created_at: "2026-01-16T13:39:42.251Z",
  },
  {
    id: "5DIEHUp8ybBwzzPyjnTa",
    slug: "rmts",
    title: "RMTS: Rheumatoid Arthritis Monitoring Technology System",
    title_ar: "نظام مراقبة التهاب المفاصل الروماتويدي (RMTS)",
    short_description:
      "A fully integrated wearable glove system for continuous rheumatoid arthritis monitoring, combining custom hardware, a mobile application, a doctor dashboard, and AI-assisted reporting.",
    short_description_ar:
      "قفاز ذكي لمراقبة حالات التهاب المفاصل الروماتويدي بشكل لحظي مع نظام مدمج لتخفيف الأعراض أثناء نوبات الالتهاب.",
    long_description:
      "RMTS was built as an end-to-end health monitoring system centered around a wearable smart glove. The glove integrates motion and biomedical sensors to track hand movement, stiffness, and condition progression related to rheumatoid arthritis.",
    long_description_ar: "",
    challenge:
      "Rheumatoid arthritis symptoms fluctuate daily and are difficult to measure objectively outside clinical visits. The challenge was to design a wearable system capable of tracking hand movement and condition changes accurately.",
    challenge_ar: "",
    features:
      "Wearable smart glove for rheumatoid arthritis monitoring\nMotion, flex, PPG, and pressure sensors\nVibration-based flare-up relief system\nESP32-based custom hardware\nBluetooth Low Energy communication\nPatient mobile application\nDoctor web dashboard\nAI-assisted medical reporting",
    features_ar: "",
    results: "",
    results_ar: "",
    impact:
      "8th place winner at Teknofest\nRanked 8 out of 13,000+ projects\nValidated in a national health innovation competition",
    impact_ar: "",
    thumbnail: "/images/projects/rmt-logo.png",
    home_image: "",
    images: [],
    logo: "",
    color: "#2a9de5",
    tech_stack: [
      "Flutter",
      "Next.js",
      "ESP32",
      "BLE",
      "Biomedical Sensors",
      "AI Reporting",
    ],
    categories: ["Mobile", "Web", "UI/UX", "AI"],
    project_type: "case-study",
    project_link: "",
    journey: [
      {
        title: "Concept & Problem Identification",
        description:
          "Finding a way to help rheumatoid arthritis patients stay connected with their doctors without constant in-person visits.",
      },
      {
        title: "Hardware Exploration & Sensor Research",
        description:
          "Research to identify which sensors could realistically track rheumatoid arthritis indicators.",
      },
      {
        title: "Wearable Glove Engineering",
        description:
          "All selected sensors integrated into a wearable glove form factor with embedded vibration-based relief.",
      },
      {
        title: "Mobile Application & Accessibility Design",
        description:
          "Flutter app with automatic glove detection and connection for patients with joint mobility limitations.",
      },
      {
        title: "Calibration & Data Accuracy",
        description:
          "Per-patient sensor calibration to ensure medically useful readings.",
      },
      {
        title: "Doctor Dashboard & AI Reporting",
        description:
          "Web dashboard for doctors to manage patients, monitor trends, and generate AI-assisted reports.",
      },
      {
        title: "Validation & Competition",
        description:
          "Achieved 8th place at Teknofest out of 13,000+ projects.",
      },
    ],
    order: 3,
    created_at: "2026-01-21T14:33:12.873Z",
  },
  {
    id: "RuvNnaolQTnYwHRPECtr",
    slug: "plant-ai",
    title: "Plant AI",
    title_ar: "Plant AI",
    short_description:
      "AI-powered plant identification and care companion app that helps you identify plants, assess their health, and manage your personal garden.",
    short_description_ar:
      "تطبيق ذكي للتعرف على النباتات والعناية بها باستخدام الذكاء الاصطناعي.",
    long_description:
      "Plant AI is a comprehensive mobile application designed to bring the power of artificial intelligence to plant enthusiasts, gardeners, and nature lovers. Using advanced machine learning through the Plant.id API, users can instantly identify over thousands of plant species by simply taking a photo.",
    long_description_ar: "",
    challenge:
      "Building an intelligent plant care app required solving complex challenges: integrating real-time AI-powered plant identification with high accuracy, creating a robust health assessment system, and designing an intuitive user experience.",
    challenge_ar: "",
    features:
      "Instant Plant Identification\nHealth Assessment & Disease Detection\nPersonal Garden Management\nSmart Watering Reminders\nDashboard & Analytics\nDark and Light themes\nGlassmorphism design",
    features_ar: "",
    results: "",
    results_ar: "",
    impact:
      "1000+ plant species identifiable\n50+ disease types detectable\nCross-platform (iOS & Android)\n<3s average identification time",
    impact_ar: "",
    thumbnail: "/images/projects/plant-ai.jpeg",
    home_image: "",
    images: [],
    logo: "",
    color: "#1fbd00",
    tech_stack: [
      "Flutter",
      "Dart",
      "Firebase Auth",
      "Cloud Firestore",
      "Firebase Storage",
      "Plant.id API",
      "Provider",
      "MVVM Architecture",
    ],
    categories: ["Mobile", "AI"],
    project_type: "product",
    project_link: "",
    journey: [],
    order: 4,
    created_at: "2026-01-27T21:54:57.350Z",
  },
  {
    id: "native-nutrition-2026",
    slug: "native",
    title: "Native",
    title_ar: "Native",
    short_description:
      "A nutrition app built around the food that's actually sold where you live: local ingredients, honest portions, and diet plans in your own cuisine. Launching first in Türkiye.",
    short_description_ar:
      "تطبيق تغذية مبني حول الطعام المتوفر فعلاً حيث تعيش: مكونات محلية، حصص واقعية، وخطط غذائية من مطبخك أنت. ينطلق أولاً في تركيا.",
    long_description:
      "Most nutrition apps are built around Western food databases, so everyday meals from other regions end up mislabeled or missing entirely. Native flips that: it is built around the food that is actually sold and cooked where you live.\n\nUsers tell Native where they are, and the app builds diet plans from local ingredients and dishes they can actually buy and cook. Portions reflect how food is really served locally, and meals can be logged in plain words instead of hunting through irrelevant database entries.\n\nNative is launching first in Türkiye, with an early access program open ahead of release.",
    long_description_ar: "",
    challenge:
      "Nutrition tracking fails when the food database doesn't match the user's reality. The challenge is building a genuinely local food and portion model: regional ingredients, realistic serving sizes, and cuisine-aware meal plans, while keeping day-to-day logging effortless.",
    challenge_ar: "",
    features:
      "Meal swaps that live where you live\nHonest local portions\nLog meals in plain words\nLocation-aware food database\nDiet plans built from your own cuisine\nEarly access program",
    features_ar: "",
    results: "",
    results_ar: "",
    impact: "Launching first in Türkiye\nEarly access program open",
    impact_ar: "",
    thumbnail: "/images/projects/native-logo-v3.png",
    home_image: "",
    images: [],
    logo: "",
    color: "#10B981",
    tech_stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    categories: ["Web", "UI/UX"],
    project_type: "product",
    project_link: "https://native-sage.vercel.app",
    journey: [],
    order: 5,
    created_at: "2026-07-07T00:00:00.000Z",
  },
  {
    id: "robofx-erp-2026",
    slug: "robofx",
    title: "RoboFX ERP",
    title_ar: "نظام RoboFX",
    short_description:
      "A custom ERP built on ERPNext and the Frappe framework for RoboFX, a hybrid production and engineering studio: branded workspace, approval workflows, and custom modules layered on top without ever touching ERPNext core, so it stays upgradeable.",
    short_description_ar:
      "نظام تخطيط موارد مؤسسي مخصص مبني على ERPNext وإطار Frappe لاستوديو RoboFX للإنتاج والهندسة: مساحة عمل بهوية خاصة، سير عمل للموافقات، ووحدات مخصصة، دون المساس بنواة ERPNext لتبقى قابلة للتحديث.",
    long_description:
      "RoboFX needed an ERP that matched how a hybrid production and engineering studio actually runs, not a generic install. We built a Frappe app that layers RoboFX branding and business logic on top of ERPNext.\n\nThe guiding rule was simple: never edit ERPNext core. Everything, the branded workspace, custom modules, approval flows, and extra fields, is delivered through hooks, Custom Fields, Workflows, and custom DocTypes. Because nothing in the core is forked, ERPNext stays fully upgradeable while RoboFX gets a system shaped around its own processes.\n\nCustom fields are exported as version-controlled fixtures, so the whole configuration is reproducible and deployable rather than clicked together by hand.",
    long_description_ar: "",
    challenge:
      "General-purpose ERPs rarely fit a specific business without either painful compromises or forking the core, which then blocks future upgrades. The challenge was to reshape ERPNext around RoboFX's real workflows, approvals, and modules while keeping the underlying platform untouched and upgradeable.",
    challenge_ar: "",
    features:
      "Built on ERPNext and the Frappe framework\nZero edits to ERPNext core, fully upgrade-safe\nBranded Desk workspace (logo, favicon, splash, custom CSS/JS)\nCustom DocTypes for studio-specific records\nApproval workflows replacing manual multi-step tables\nCustom Fields exported as version-controlled fixtures\nHook-based customization, reproducible deployments",
    features_ar: "",
    results: "",
    results_ar: "",
    impact:
      "ERPNext core kept 100% upgrade-safe\nStudio operations, approvals, and records in one system\nConfiguration version-controlled and reproducible",
    impact_ar: "",
    thumbnail: "/images/projects/robofx-logo.png",
    home_image: "",
    images: [],
    logo: "",
    color: "#E8622A",
    tech_stack: ["ERPNext", "Frappe", "Python", "JavaScript"],
    categories: ["Web", "ERP"],
    project_type: "case-study",
    project_link: "",
    journey: [],
    order: 6,
    created_at: "2026-07-15T00:00:00.000Z",
  },
];

export default async function PortfolioPage() {
  let projects: Project[] = FALLBACK_PROJECTS;
  try {
    const dbProjects = await getProjects();
    if (dbProjects.length > 0) {
      projects = dbProjects.map((p) => ({
        ...p,
        thumbnail: p.thumbnail && !p.thumbnail.includes("/images/projects/")
          ? p.thumbnail
          : FALLBACK_PROJECTS.find((fp) => fp.slug === p.slug)?.thumbnail || p.thumbnail,
      }));
    }
  } catch {
    // Fallback to hardcoded data
  }

  return (
    <div>
      <PortfolioHero projectCount={projects.length} />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pb-32 pt-16">
        <ProjectGrid projects={projects} />
      </div>
    </div>
  );
}
