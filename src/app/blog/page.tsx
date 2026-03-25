import type { Metadata } from "next";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { PostGrid } from "@/components/blog/PostGrid";
import { getPosts } from "@/services/blog.service";
import type { BlogPost } from "@/lib/types";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Technical insights, behind-the-scenes engineering, and industry commentary from Mawj.",
  twitter: {
    card: "summary_large_image",
    title: "Blog | Mawj",
    description:
      "Technical insights, behind-the-scenes engineering, and industry commentary from Mawj.",
  },
};

// Hardcoded fallback data — used when Supabase is unavailable or returns empty
const SEED_POSTS: BlogPost[] = [
  {
    id: "seed-1",
    slug: "building-legal-ai-that-doesnt-hallucinate",
    title: "Building Legal AI That Doesn't Hallucinate",
    excerpt:
      "How we engineered zero-hallucination citation enforcement in SnowLex — and why most legal AI tools get this wrong.",
    content:
      "# Building Legal AI That Doesn't Hallucinate\n\nMost AI-powered legal tools treat law as plain text. They feed documents into an LLM, ask it a question, and return whatever the model generates. This is fundamentally dangerous in legal contexts.\n\nAt SnowLex, we took a different approach...\n\n## The Problem\n\nLegal professionals need two things from AI: **accuracy** and **traceability**. An answer without a citation is worse than no answer at all.\n\n## Our Approach\n\nWe built a RAG pipeline that enforces citation grounding at every step. Every claim in a response must trace back to a specific document, section, and paragraph.\n\n## Results\n\n- 100% citation-backed answers\n- 90% reduction in research time\n- 2M+ documents indexed and searchable\n\nThe key insight: in legal AI, the retrieval system matters more than the generation model.",
    author: "Mohammad Soqar",
    category: "Engineering",
    tags: ["AI", "Legal Tech", "RAG", "NLP"],
    featured_image: "/images/blog/legal-ai.png",
    published_at: "2026-03-20T10:00:00Z",
    status: "published",
    reading_time: 5,
  },
  {
    id: "seed-2",
    slug: "from-sensors-to-software-rmts",
    title: "From Sensors to Software: Building RMTS",
    excerpt:
      "The journey of building a wearable health monitoring system — from hardware prototyping to a full-stack medical platform.",
    content:
      "# From Sensors to Software: Building RMTS\n\nRMTS started as a simple question: how can we help rheumatoid arthritis patients stay connected with their doctors between visits?\n\nThe answer turned into a full-stack system spanning custom hardware, mobile apps, web dashboards, and AI reporting.\n\n## The Hardware Challenge\n\nIntegrating motion sensors, flex sensors, PPG, and pressure sensors into a wearable glove that's both accurate and comfortable.\n\n## The Software Stack\n\nFlutter for the patient-facing mobile app. Next.js for the doctor dashboard. ESP32 for the hardware controller. BLE for communication.\n\n## Validation\n\nRMTS ranked 8th at Technofest out of 13,000+ projects — validating both the technical approach and the medical value.",
    author: "Mohammad Soqar",
    category: "Behind the Scenes",
    tags: ["IoT", "Healthcare", "Flutter", "Hardware"],
    featured_image: "/images/blog/rmts-build.png",
    published_at: "2026-03-15T10:00:00Z",
    status: "published",
    reading_time: 7,
  },
];

export default async function BlogPage() {
  let posts: BlogPost[] = SEED_POSTS;
  try {
    const dbPosts = await getPosts();
    if (dbPosts.length > 0) posts = dbPosts;
  } catch {
    // Fallback to hardcoded data
  }

  return (
    <div className="py-24 px-6 md:px-12">
      <div className="max-w-[1200px] mx-auto">
        <SectionLabel>Blog</SectionLabel>
        <SectionTitle>Insights & Updates</SectionTitle>
        <p className="text-mawj-text-secondary max-w-[600px] mb-12 leading-relaxed">
          Technical insights, engineering deep-dives, and behind-the-scenes from
          the Mawj team.
        </p>

        <PostGrid posts={posts} />
      </div>
    </div>
  );
}
