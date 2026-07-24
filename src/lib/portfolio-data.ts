import type { Project } from "./types";

// Hardcoded portfolio data — will be replaced with Supabase queries
const PROJECTS: Project[] = [
  {
    id: "VfbrLjOFT6ZBVzmH1fec",
    slug: "snowlex",
    title: "snowLEX: AI Legal Research Platform",
    title_ar: "",
    short_description:
      "A legally reliable AI research platform combining large-scale vector search with a purpose-built legal dashboard for real-world legal workflows.",
    long_description:
      "snowLEX was built to solve two deeply connected problems in modern legal technology: the unreliability of generic AI in legal reasoning, and the lack of usable, modern interfaces for AI-powered legal research.\n\nThe platform enables lawyers and researchers to interact with AI through a structured dashboard: managing chats, uploading legal documents, reviewing citations, and navigating sources with full transparency. Every UI decision was guided by legal usability principles: clarity, traceability, and trust.\n\nsnowLEX treats law as structured knowledge, not just text. The system enforces citation grounding at every step, ensuring that AI responses are not only fast, but legally defensible.",
    challenge:
      "The core challenge was engineering both intelligence and usability at scale.\n\nOn the backend, over 1.5 million EU legal documents were statistically overpowering Finnish national statutes, causing incorrect prioritization in search results. On the frontend, most AI legal tools fail to offer interfaces suitable for professional legal work.\n\nThe challenge was to design a system that retrieves the right law (not just the closest text), guarantees traceable citations, and provides a dashboard lawyers can actually work with daily.",
    features:
      "Hybrid search engine indexing 2M+ legal vectors\nRAG pipeline with strict source verification\nZero-hallucination citation enforcement\nFull-featured Next.js legal dashboard\nMulti-chat system with session persistence\nDocument upload & analysis (PDFs)\nMetadata-aware filtering (jurisdiction, year, authority)\nLocal LLM inference via Ollama for privacy",
    results: "",
    impact:
      "90% reduction in legal research time\n2M+ legal documents embedded and indexed\n100% citation-backed answers (zero hallucination tolerance)\nFull-featured legal research dashboard adopted for real workflows",
    thumbnail: "/images/projects/snowlex-logo.png",
    images: [],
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
      "BGE-M3 Embeddings",
    ],
    categories: ["AI", "Web"],
    project_type: "case-study",
    project_link: "https://snowlex.fi",
    journey: [
      {
        title: "Legal Research & Feasibility Study",
        description:
          "Extensive research on what authoritative legal data is available from Finlex and EUR-Lex, understanding document structures, metadata quality, and why generic AI systems fail in legal contexts.",
      },
      {
        title: "MVP Architecture & Early Prototyping",
        description:
          "A basic RAG pipeline was implemented to test whether retrieval-augmented generation could work reliably for legal queries. Retrieval logic was prioritized over generation quality.",
      },
      {
        title: "Embedding Pipeline & Vectorization",
        description:
          "Built a large-scale embedding pipeline vectorizing legal documents from Finlex and EUR-Lex with rich metadata structures (year, authority, jurisdiction, document type).",
      },
      {
        title: "Experimental Interface (Streamlit)",
        description:
          "Streamlit was used as a research tool to rapidly test legal queries, visualize retrieved sources, and validate citation behavior before committing to a full web product.",
      },
      {
        title: "Transition to Full Web Platform",
        description:
          "Streamlit was replaced with a full Next.js web application featuring a professional legal dashboard, chat-based research workflows, document upload, and multi-session support.",
      },
      {
        title: "Large-Scale Data Expansion & System Hardening",
        description:
          "The dataset expanded to 2M+ legal documents. Retrieval logic was refined to prevent EU data from drowning out Finnish law. Zero-hallucination constraints were enforced more strictly.",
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
      "A fully integrated wearable glove system for continuous rheumatoid arthritis monitoring, combining custom hardware, a mobile application, a doctor dashboard, and AI-assisted reporting, with an embedded vibration-based relief mechanism for flare-ups.",
    long_description:
      "RMTS was built as an end-to-end health monitoring system centered around a wearable smart glove. The glove integrates motion and biomedical sensors to track hand movement, stiffness, and condition progression related to rheumatoid arthritis. Data is transmitted via Bluetooth Low Energy to a Flutter mobile application, where patients can view their condition in real time.\n\nA vibration-based relief system embedded inside the glove activates during detected flare-ups to help reduce discomfort.\n\nOn the clinical side, a dedicated web platform allows doctors to review patient history, monitor trends, manage appointments, and receive AI-generated medical reports based on collected sensor data.\n\nThe project was validated nationally after ranking 8th place at Teknofest, competing against over 13,000 projects in the Health Technologies category.",
    challenge:
      "Rheumatoid arthritis symptoms fluctuate daily and are difficult to measure objectively outside clinical visits. Patients lack continuous monitoring tools, and doctors rely heavily on subjective descriptions. The challenge was to design a wearable system capable of tracking hand movement and condition changes accurately while also providing immediate relief during flare-ups.",
    features:
      "Wearable smart glove for rheumatoid arthritis monitoring\nMotion, flex, PPG, and pressure sensors\nVibration-based flare-up relief system\nESP32-based custom hardware\nBluetooth Low Energy communication\nAutomatic glove detection and pairing\nPatient mobile application\nDoctor web dashboard\nAppointment booking system\nAI-assisted medical reporting",
    results: "",
    impact:
      "8th place winner at Teknofest\nRanked 8 out of 13,000+ projects\nValidated in a national health innovation competition",
    thumbnail: "/images/projects/rmt-logo.png",
    images: [
      "/images/projects/rmts/glove.jpeg",
      "/images/projects/rmts/glove2.jpeg",
      "/images/projects/rmts/glove_hand.jpeg",
      "/images/projects/rmts/glove-cropped.jpeg",
    ],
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
          "The project started as an idea: finding a way to help rheumatoid arthritis patients stay connected with their doctors without needing constant in-person visits.",
      },
      {
        title: "Hardware Exploration & Sensor Research",
        description:
          "Extensive research to identify which sensors could realistically track rheumatoid arthritis indicators: motion sensors, flex sensors, PPG, pressure sensors, and vibration motors.",
      },
      {
        title: "Wearable Glove Engineering",
        description:
          "All selected sensors were integrated into a wearable glove form factor with a vibration-based relief system for active flare-up relief.",
      },
      {
        title: "Mobile Application & Accessibility Design",
        description:
          "A Flutter mobile application with automatic glove detection and connection, designed for users with joint mobility limitations.",
      },
      {
        title: "Calibration & Data Accuracy",
        description:
          "Per-patient calibration logic for every sensor to ensure readings were meaningful and medically useful.",
      },
      {
        title: "Doctor Dashboard & AI Reporting",
        description:
          "Web dashboard for doctors to manage patients, review vitals, monitor trends, and generate AI-assisted reports.",
      },
      {
        title: "Validation & Competition",
        description:
          "The fully integrated system achieved 8th place at Teknofest out of 13,000+ projects in the Health Technologies category.",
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
    long_description:
      "Plant AI is a comprehensive mobile application designed to bring the power of artificial intelligence to plant enthusiasts, gardeners, and nature lovers. Using advanced machine learning through the Plant.id API, users can instantly identify over thousands of plant species by simply taking a photo.\n\nBeyond identification, the app provides detailed health assessments, detecting diseases and pests that may be affecting your plants. Each plant comes with personalized care instructions including optimal watering schedules, light requirements, and soil recommendations.\n\nThe integrated \"My Garden\" feature allows users to build and manage their personal digital garden, track their plant collection, set care reminders, and monitor plant health over time. With a beautiful dark/light theme interface and intuitive user experience, Plant AI makes plant care accessible and enjoyable for everyone.",
    challenge:
      "Building an intelligent plant care app required solving complex challenges: integrating real-time AI-powered plant identification with high accuracy, creating a robust health assessment system capable of detecting various plant diseases, and designing an intuitive user experience that makes advanced technology accessible to users of all skill levels.",
    features:
      "Instant Plant Identification\nHealth Assessment & Disease Detection\nPersonal Garden Management\nSmart Watering Reminders\nDashboard & Analytics\nDark and Light themes\nGlassmorphism design with smooth animations",
    results: "",
    impact:
      "1000+ plant species identifiable\n50+ disease types detectable\nCross-platform (iOS & Android)\n<3s average identification time\n2 theme modes (Dark/Light)",
    thumbnail: "/images/projects/plant-ai.jpeg",
    images: ["/images/projects/plant-ai.jpeg"],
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
    long_description:
      "Most nutrition apps are built around Western food databases, so everyday meals from other regions end up mislabeled or missing entirely. Native flips that: it is built around the food that is actually sold and cooked where you live.\n\nUsers tell Native where they are, and the app builds diet plans from local ingredients and dishes they can actually buy and cook. Portions reflect how food is really served locally, and meals can be logged in plain words instead of hunting through irrelevant database entries.\n\nNative is launching first in Türkiye, with an early access program open ahead of release.",
    challenge:
      "Nutrition tracking fails when the food database doesn't match the user's reality. The challenge is building a genuinely local food and portion model: regional ingredients, realistic serving sizes, and cuisine-aware meal plans, while keeping day-to-day logging effortless.",
    features:
      "Meal swaps that live where you live\nHonest local portions\nLog meals in plain words\nLocation-aware food database\nDiet plans built from your own cuisine\nEarly access program",
    results: "",
    impact: "Launching first in Türkiye\nEarly access program open",
    thumbnail: "/images/projects/native-logo-v3.png",
    images: [],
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
    long_description:
      "RoboFX needed an ERP that matched how a hybrid production and engineering studio actually runs, not a generic install. We built a Frappe app that layers RoboFX branding and business logic on top of ERPNext.\n\nThe guiding rule was simple: never edit ERPNext core. Everything, the branded workspace, custom modules, approval flows, and extra fields, is delivered through hooks, Custom Fields, Workflows, and custom DocTypes. Because nothing in the core is forked, ERPNext stays fully upgradeable while RoboFX gets a system shaped around its own processes.\n\nCustom fields are exported as version-controlled fixtures, so the whole configuration is reproducible and deployable rather than clicked together by hand.",
    challenge:
      "General-purpose ERPs rarely fit a specific business without either painful compromises or forking the core, which then blocks future upgrades. The challenge was to reshape ERPNext around RoboFX's real workflows, approvals, and modules while keeping the underlying platform untouched and upgradeable.",
    features:
      "Built on ERPNext and the Frappe framework\nZero edits to ERPNext core, fully upgrade-safe\nBranded Desk workspace (logo, favicon, splash, custom CSS/JS)\nCustom DocTypes for studio-specific records\nApproval workflows replacing manual multi-step tables\nCustom Fields exported as version-controlled fixtures\nHook-based customization, reproducible deployments",
    results: "",
    impact:
      "ERPNext core kept 100% upgrade-safe\nStudio operations, approvals, and records in one system\nConfiguration version-controlled and reproducible",
    thumbnail: "/images/projects/robofx-logo.png",
    images: [],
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

export function getAllProjects(): Project[] {
  return PROJECTS.sort((a, b) => a.order - b.order);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getProjectsByType(type: "case-study" | "product"): Project[] {
  return PROJECTS.filter((p) => p.project_type === type).sort(
    (a, b) => a.order - b.order
  );
}
