import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { BlogPost } from "@/lib/types";

// Same seed data — will be replaced with Supabase
const SEED_POSTS: BlogPost[] = [
  {
    id: "seed-1",
    slug: "building-legal-ai-that-doesnt-hallucinate",
    title: "Building Legal AI That Doesn't Hallucinate",
    excerpt:
      "How we engineered zero-hallucination citation enforcement in SnowLex.",
    content:
      "Most AI-powered legal tools treat law as plain text. They feed documents into an LLM, ask it a question, and return whatever the model generates. This is fundamentally dangerous in legal contexts.\n\nAt SnowLex, we took a different approach.\n\n## The Problem\n\nLegal professionals need two things from AI: accuracy and traceability. An answer without a citation is worse than no answer at all.\n\nGeneric LLMs hallucinate. They generate plausible-sounding text that may reference laws that don't exist, misquote statutes, or conflate jurisdictions. In a legal context, this isn't just unhelpful — it's potentially harmful.\n\n## Our Approach\n\nWe built a RAG (Retrieval-Augmented Generation) pipeline that enforces citation grounding at every step. The architecture works like this:\n\n1. **Query Understanding**: The user's legal question is parsed and enriched with metadata context (jurisdiction, document type, time period).\n\n2. **Hybrid Retrieval**: We use a combination of dense vector search (BGE-M3 embeddings) and metadata filtering to find the most relevant legal documents.\n\n3. **Citation Enforcement**: Every claim in the generated response must trace back to a specific document, section, and paragraph. If the model can't cite a source, it says so — it never fabricates one.\n\n4. **Jurisdiction Awareness**: Finnish national law is prioritized over EU-level law when the query context calls for it, solving the statistical overpowering problem.\n\n## The Technical Challenge\n\nWith 2M+ legal documents in the index, EU regulations were statistically dominating search results. A query about Finnish contract law might return EU directives instead of the relevant Finnish statute.\n\nWe solved this with metadata-aware ranking: documents are scored not just by semantic similarity, but by jurisdictional relevance, recency, and legal authority level.\n\n## Results\n\n- 100% citation-backed answers (zero hallucination tolerance)\n- 90% reduction in legal research time\n- 2M+ documents indexed across Finlex and EUR-Lex\n- Full dashboard adopted for daily legal research workflows\n\nThe key insight: in legal AI, the retrieval system matters more than the generation model. Get retrieval right, enforce citations strictly, and the generation quality follows.",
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
      "The journey of building a wearable health monitoring system.",
    content:
      "RMTS started as a simple question: how can we help rheumatoid arthritis patients stay connected with their doctors between visits?\n\nThe answer turned into a full-stack system spanning custom hardware, mobile apps, web dashboards, and AI reporting.\n\n## The Hardware Challenge\n\nIntegrating motion sensors, flex sensors, PPG (photoplethysmography), and pressure sensors into a wearable glove that's both accurate and comfortable to wear for extended periods.\n\nThe ESP32 microcontroller was chosen as the central controller. It handles:\n- Reading from multiple sensors simultaneously\n- BLE (Bluetooth Low Energy) communication with the mobile app\n- Triggering the vibration-based relief system during flare-ups\n\n## The Software Stack\n\n**Patient Side**: Flutter mobile app with automatic glove detection and pairing. We focused heavily on accessibility — patients with rheumatoid arthritis have limited joint mobility, so the UX had to minimize physical interaction.\n\n**Doctor Side**: A Next.js web dashboard for reviewing patient data, monitoring trends, managing appointments, and generating AI-assisted medical reports.\n\n## Calibration\n\nOne of the most critical phases was calibration. Every sensor needed per-patient calibration to produce meaningful readings:\n\n- Joint movement range calibration\n- Finger flex sensitivity calibration\n- PPG calibration for heart rate accuracy\n\nWithout calibration, raw sensor data is noise. With it, you get medically useful indicators that can be tracked over time.\n\n## Validation\n\nRMTS was submitted to Technofest and ranked 8th out of 13,000+ projects in the Health Technologies category. This validated both the technical approach and the medical value of the system.\n\nThe project demonstrated that a small team can build a full hardware + software medical system — from custom PCB design to AI-powered reporting — when the problem is clearly defined and the architecture is sound.",
    author: "Mohammad Soqar",
    category: "Behind the Scenes",
    tags: ["IoT", "Healthcare", "Flutter", "Hardware"],
    featured_image: "/images/blog/rmts-build.png",
    published_at: "2026-03-15T10:00:00Z",
    status: "published",
    reading_time: 7,
  },
];

function getPostBySlug(slug: string): BlogPost | undefined {
  return SEED_POSTS.find((p) => p.slug === slug);
}

export async function generateStaticParams() {
  return SEED_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.published_at,
      authors: [post.author],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const date = new Date(post.published_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Simple markdown-to-sections renderer
  const sections = post.content.split("\n\n").map((block, i) => {
    if (block.startsWith("## ")) {
      return (
        <h2
          key={i}
          className="font-display font-bold text-2xl mt-10 mb-4"
        >
          {block.replace("## ", "")}
        </h2>
      );
    }
    if (block.startsWith("# ")) {
      return null; // Skip h1, we show title separately
    }
    if (block.startsWith("- ")) {
      const items = block.split("\n").map((line) => line.replace(/^- /, ""));
      return (
        <ul key={i} className="list-disc list-inside space-y-1 mb-4 text-mawj-text-secondary">
          {items.map((item, j) => (
            <li key={j}>{item}</li>
          ))}
        </ul>
      );
    }
    if (block.match(/^\d+\./)) {
      const items = block.split("\n").map((line) => line.replace(/^\d+\.\s*/, ""));
      return (
        <ol key={i} className="list-decimal list-inside space-y-2 mb-4 text-mawj-text-secondary">
          {items.map((item, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.*?)\*\*/g, "<strong class='text-white'>$1</strong>") }} />
          ))}
        </ol>
      );
    }
    return (
      <p
        key={i}
        className="text-mawj-text-secondary leading-relaxed mb-4"
        dangerouslySetInnerHTML={{
          __html: block.replace(
            /\*\*(.*?)\*\*/g,
            "<strong class='text-white'>$1</strong>"
          ),
        }}
      />
    );
  });

  return (
    <div className="py-24 px-6 md:px-12">
      <article className="max-w-[720px] mx-auto">
        <Link
          href="/blog"
          className="text-sm text-mawj-text-secondary hover:text-mawj-purple transition-colors mb-8 inline-block"
        >
          &larr; Back to Blog
        </Link>

        {/* Meta */}
        <div className="flex items-center gap-3 mb-4">
          <Badge variant="purple">{post.category}</Badge>
          <span className="text-sm text-mawj-gray">{date}</span>
          {post.reading_time && (
            <span className="text-sm text-mawj-gray">
              {post.reading_time} min read
            </span>
          )}
        </div>

        <h1 className="font-display font-bold text-4xl md:text-5xl leading-tight mb-4">
          {post.title}
        </h1>

        <p className="text-sm text-mawj-text-secondary mb-8">
          By <span className="text-white">{post.author}</span>
        </p>

        {/* Featured image */}
        {post.featured_image && (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-12 bg-mawj-dark-surface border border-mawj-dark-border">
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content */}
        <div className="prose-mawj">{sections}</div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-mawj-dark-border">
            <SectionLabel>Tags</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
