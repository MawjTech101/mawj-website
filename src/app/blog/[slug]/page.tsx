import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownRenderer } from "@/components/blog/MarkdownRenderer";
import { BlogPostHeader } from "@/components/blog/BlogPostHeader";
import {
  getPostBySlug as getPostFromDB,
  getPosts,
} from "@/services/blog.service";
import type { BlogPost } from "@/lib/types";

// Hardcoded fallback data -- used when Supabase is unavailable or returns empty
const SEED_POSTS: BlogPost[] = [
  {
    id: "seed-1",
    slug: "building-legal-ai-that-doesnt-hallucinate",
    title: "Building Legal AI That Doesn't Hallucinate",
    excerpt:
      "How we engineered zero-hallucination citation enforcement in SnowLex.",
    content:
      "<p>Most AI-powered legal tools treat law as plain text. They feed documents into an LLM, ask it a question, and return whatever the model generates. This is fundamentally dangerous in legal contexts.</p><p>At SnowLex, we took a different approach.</p><h2>The Problem</h2><p>Legal professionals need two things from AI: <strong>accuracy</strong> and <strong>traceability</strong>. An answer without a citation is worse than no answer at all.</p><p>Generic LLMs hallucinate. They generate plausible-sounding text that may reference laws that don't exist, misquote statutes, or conflate jurisdictions. In a legal context, this isn't just unhelpful \u2014 it's potentially harmful.</p><h2>Our Approach</h2><p>We built a RAG (Retrieval-Augmented Generation) pipeline that enforces citation grounding at every step. The architecture works like this:</p><ol><li><strong>Query Understanding</strong>: The user's legal question is parsed and enriched with metadata context (jurisdiction, document type, time period).</li><li><strong>Hybrid Retrieval</strong>: We use a combination of dense vector search (BGE-M3 embeddings) and metadata filtering to find the most relevant legal documents.</li><li><strong>Citation Enforcement</strong>: Every claim in the generated response must trace back to a specific document, section, and paragraph. If the model can't cite a source, it says so \u2014 it never fabricates one.</li><li><strong>Jurisdiction Awareness</strong>: Finnish national law is prioritized over EU-level law when the query context calls for it, solving the statistical overpowering problem.</li></ol><h2>The Technical Challenge</h2><p>With 2M+ legal documents in the index, EU regulations were statistically dominating search results. A query about Finnish contract law might return EU directives instead of the relevant Finnish statute.</p><p>We solved this with metadata-aware ranking: documents are scored not just by semantic similarity, but by jurisdictional relevance, recency, and legal authority level.</p><h2>Results</h2><ul><li>100% citation-backed answers (zero hallucination tolerance)</li><li>90% reduction in legal research time</li><li>2M+ documents indexed across Finlex and EUR-Lex</li><li>Full dashboard adopted for daily legal research workflows</li></ul><p>The key insight: in legal AI, the retrieval system matters more than the generation model. Get retrieval right, enforce citations strictly, and the generation quality follows.</p>",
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
      "<p>RMTS started as a simple question: how can we help rheumatoid arthritis patients stay connected with their doctors between visits?</p><p>The answer turned into a full-stack system spanning custom hardware, mobile apps, web dashboards, and AI reporting.</p><h2>The Hardware Challenge</h2><p>Integrating motion sensors, flex sensors, PPG (photoplethysmography), and pressure sensors into a wearable glove that's both accurate and comfortable to wear for extended periods.</p><p>The ESP32 microcontroller was chosen as the central controller. It handles:</p><ul><li>Reading from multiple sensors simultaneously</li><li>BLE (Bluetooth Low Energy) communication with the mobile app</li><li>Triggering the vibration-based relief system during flare-ups</li></ul><h2>The Software Stack</h2><p><strong>Patient Side</strong>: Flutter mobile app with automatic glove detection and pairing. We focused heavily on accessibility \u2014 patients with rheumatoid arthritis have limited joint mobility, so the UX had to minimize physical interaction.</p><p><strong>Doctor Side</strong>: A Next.js web dashboard for reviewing patient data, monitoring trends, managing appointments, and generating AI-assisted medical reports.</p><h2>Calibration</h2><p>One of the most critical phases was calibration. Every sensor needed per-patient calibration to produce meaningful readings:</p><ul><li>Joint movement range calibration</li><li>Finger flex sensitivity calibration</li><li>PPG calibration for heart rate accuracy</li></ul><p>Without calibration, raw sensor data is noise. With it, you get medically useful indicators that can be tracked over time.</p><h2>Validation</h2><p>RMTS was submitted to Technofest and ranked 8th out of 13,000+ projects in the Health Technologies category. This validated both the technical approach and the medical value of the system.</p><p>The project demonstrated that a small team can build a full hardware + software medical system \u2014 from custom PCB design to AI-powered reporting \u2014 when the problem is clearly defined and the architecture is sound.</p>",
    author: "Mohammad Soqar",
    category: "Behind the Scenes",
    tags: ["IoT", "Healthcare", "Flutter", "Hardware"],
    featured_image: "/images/blog/rmts-build.png",
    published_at: "2026-03-15T10:00:00Z",
    status: "published",
    reading_time: 7,
  },
  {
    id: "seed-3",
    slug: "the-messy-reality-of-working-with-data",
    title: "The Messy Reality of Working with Data",
    excerpt:
      "You've built a promising ML model, only to watch it fail in production. The culprit is often not your architecture — it's your data.",
    content:
      "<p>You've built a promising machine learning model, trained it on thousands of rows, and deployed it, only to find that it fails miserably in production. The culprit is often not your model architecture; it's your <strong>data</strong>.</p><p>In the age of data science, we constantly hear about data analysis, data engineering, data preprocessing, and big data. But what kind of &quot;data&quot; are we really working with, and how can we truly learn from it?</p><h2>First, What Is Data?</h2><p>At its core, data is information or signals collected from the world around us. With the rise of the internet, smart devices, and social media, data has exploded in volume, variety, and velocity. This explosion gave birth to big data and made data the fuel for machine learning (ML).</p><p>Without data, machines simply cannot learn. Data is the foundation for <strong>predictions</strong>, <strong>pattern recognition</strong>, and <strong>decision-making</strong> in every ML pipeline, from chatbots to self-driving cars.</p><h2>Mistake #1: You Don't Really Understand Your Data</h2><p>No matter how well you think you know your data, you don't \u2014 not until you've explored it thoroughly. Many developers jump into modeling after a few <code>.head()</code> and <code>.describe()</code> calls in pandas. But <strong>assumptions kill models</strong>.</p><h3>What to do:</h3><ol><li>Perform Exploratory Data Analysis (EDA) with tools like <code>pandas-profiling</code>, <code>Sweetviz</code>, <code>seaborn</code> and <code>matplotlib</code>.</li><li>Visualize distributions, missing values, outliers, and correlations.</li><li>Understand <strong>context</strong>: Who collected this data? How? Why?</li></ol><blockquote><p>&quot;Always start with the data. Not with the model.&quot; \u2014 Andrew Ng</p></blockquote><h2>Mistake #2: Cleaning Without Understanding</h2><p>Yes, data cleaning is crucial. But over-cleaning can remove essential signals or worse, distort your data's meaning.</p><p><strong>Example:</strong> One developer filtered out all &quot;anomalous&quot; values in a healthcare dataset without realizing those anomalies were indicators of rare but dangerous conditions. The model became blind to edge cases.</p><h3>What to do:</h3><ol><li>Before removing, ask: <strong>Is this really noise, or is it a signal?</strong></li><li>Always keep a copy of your <strong>raw data</strong>.</li><li>Document all cleaning steps; use notebooks or Data Version Control (DVC).</li></ol><h2>Mistake #3: Using Irrelevant or Non-Representative Data</h2><p>Your model is only as good as the data it learns from. If you're building a sentiment analysis model for Arabic, don't train it on English-only reviews. If you're building for a global audience, don't rely solely on US-based data.</p><p>This is especially critical when dealing with languages other than English. Modern ML models often rely on <strong>vector embeddings</strong> to represent text meaning, but most open-source models are optimized for English. Blindly applying them to foreign-language datasets often leads to <strong>semantic loss</strong> or poor performance.</p><h3>What to do:</h3><ul><li>Always use <strong>language-specific</strong> or <strong>multilingual models</strong> that preserve <strong>semantic meaning</strong> across languages.</li><li>Validate that your data is <strong>representative</strong> of your use case.</li><li>Be wary of <strong>biases</strong> and <strong>imbalanced datasets</strong>.</li><li>For vector search tasks, evaluate multilingual embedding models (e.g., <code>sentence-transformers</code>, <code>LaBSE</code>, or <code>XLM-R</code>).</li><li>Run <strong>semantic similarity tests</strong> and <strong>retrieval benchmarks</strong> before production.</li></ul><h2>Mistake #4: Believing &quot;More Data&quot; Always Solves Everything</h2><p>It's tempting to assume more data equals better model. And often, that's true \u2014 but not always. How accurate is the <strong>data</strong> you have? Poorly labeled or irrelevant data can hurt performance and waste resources.</p><h3>What to do:</h3><ul><li>Prioritize <strong>high-quality</strong>, <strong>well-labeled</strong> data.</li><li>Use <strong>active learning</strong> to label only the most informative samples.</li><li>Leverage small, curated datasets before scaling up.</li></ul><p><strong>Quality &gt; Quantity</strong>, especially when resources are limited.</p><h2>Mistake #5: Rushing the Data Pipeline</h2><p>In a rush to build, many teams cut corners in data processing. But sloppy pipelines are hard to debug and scale, especially when your model fails in production.</p><p>A model trained on poorly prepared data is like a student learning from a messy textbook \u2014 full of errors, missing pages, and broken logic. No matter how fancy your model architecture is, garbage in still means garbage out.</p><p>Don't treat data processing as a side task. It's your <strong>model's foundation</strong>.</p><h3>What to do:</h3><ul><li>Design <strong>modular, reproducible, and testable</strong> pipelines.</li><li>Use orchestration tools like Apache Airflow, MLflow, or Prefect.</li><li>Monitor for data drift and pipeline failures throughout the lifecycle.</li><li>Document preprocessing steps so others (and future-you) can reproduce them.</li></ul><h2>Mistake #6: Ignoring Early Overfitting</h2><p><strong>Overfitting</strong> is when your model learns the <strong>noise</strong> in your training data rather than the true <strong>signal</strong>. It performs well on the training set but poorly on unseen data.</p><p>When I first trained a neural network using MobileNetV2 on the ImageNet dataset, I noticed something odd: my training accuracy was high, but the validation accuracy lagged behind significantly. It turned out to be overfitting \u2014 and that was actually a good thing. It gave me a starting point to understand what the model was learning and how to improve it through regularization, data augmentation, and tuning.</p><p>When your model first overfits, that's not failure \u2014 that's <strong>insight</strong>!</p><h3>What to do:</h3><ul><li>Watch learning curves (train vs. val accuracy/loss).</li><li>Use tools like TensorBoard or Weights &amp; Biases to track performance.</li></ul><h2>Mistake #7: Assuming Data Is Perfect</h2><p>Real-world data is always messy. Expect missing values, inconsistent formats, noisy labels, and human errors. Real-world data is dirty, incomplete, and rarely ready for modeling \u2014 and that's okay.</p><h2>Conclusion</h2><p>Machine learning success isn't just about powerful models or fancy APIs. It's about your relationship with <strong>data</strong>. Treat your data like a living, evolving entity.</p><p>When in doubt, return to the basics:</p><ul><li><strong>Is my data trustworthy?</strong></li><li><strong>Does it reflect reality?</strong></li><li><strong>What assumptions am I making?</strong></li></ul><p>By avoiding these common mistakes, you'll build more reliable, ethical, and impactful machine learning systems \u2014 the kind that actually work in the real world.</p>",
    author: "Sham Al Ahmad",
    category: "Engineering",
    tags: ["Machine Learning", "Data Science", "Data Engineering", "AI"],
    featured_image: "",
    published_at: "2025-04-04T10:00:00Z",
    status: "published",
    reading_time: 5,
  },
];

function getLocalPostBySlug(slug: string): BlogPost | undefined {
  return SEED_POSTS.find((p) => p.slug === slug);
}

async function resolvePost(slug: string): Promise<BlogPost | null> {
  try {
    const dbPost = await getPostFromDB(slug);
    if (dbPost) return dbPost;
  } catch {
    // Fallback to local data
  }
  return getLocalPostBySlug(slug) ?? null;
}

export async function generateStaticParams() {
  try {
    const dbPosts = await getPosts();
    if (dbPosts.length > 0) return dbPosts.map((p) => ({ slug: p.slug }));
  } catch {
    // Fallback to local data
  }
  return SEED_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await resolvePost(slug);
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
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | Mawj`,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await resolvePost(slug);

  if (!post) notFound();

  const date = new Date(post.published_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          author: {
            "@type": "Person",
            name: post.author,
          },
          datePublished: post.published_at,
          ...(post.featured_image
            ? { image: `https://mawjtech.com${post.featured_image}` }
            : {}),
          publisher: {
            "@type": "Organization",
            name: "Mawj",
            url: "https://mawjtech.com",
          },
        }}
      />

      {/* Hero / Header area */}
      <BlogPostHeader post={post} date={date} />

      {/* Article body */}
      <article className="px-6 md:px-12 pb-32">
        <div className="max-w-[720px] mx-auto">
          {/* Content */}
          <div className="prose-mawj">
            <MarkdownRenderer content={post.content} />
          </div>

          {/* Tags -- simple inline text */}
          {post.tags.length > 0 && (
            <div className="mt-20 pt-10 border-t border-white/[0.06]">
              <p className="font-mono text-xs font-medium text-mawj-gray uppercase tracking-[0.2em] mb-5">
                Tags
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {post.tags.map((tag) => (
                  <span key={tag} className="text-sm text-mawj-text-secondary">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Back to blog + Share */}
          <div className="mt-16 pt-10 border-t border-white/[0.06] flex items-center justify-between">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-medium text-mawj-text-secondary hover:text-mawj-purple transition-colors group"
            >
              <svg
                className="w-4 h-4 transition-transform group-hover:-translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                />
              </svg>
              Back to Blog
            </Link>

            {/* Share links */}
            <div className="flex items-center gap-4">
              <span className="text-xs text-mawj-gray">Share</span>
              <a
                href={`https://x.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`https://mawjtech.com/blog/${post.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-mawj-gray hover:text-mawj-purple transition-colors"
                aria-label="Share on X"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://mawjtech.com/blog/${post.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-mawj-gray hover:text-mawj-purple transition-colors"
                aria-label="Share on LinkedIn"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
