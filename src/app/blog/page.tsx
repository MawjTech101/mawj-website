import type { Metadata } from "next";
import { PostGrid } from "@/components/blog/PostGrid";
import { BlogHero } from "@/components/blog/BlogHero";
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

// Hardcoded fallback data -- used when Supabase is unavailable or returns empty
const SEED_POSTS: BlogPost[] = [
  {
    id: "seed-1",
    slug: "building-legal-ai-that-doesnt-hallucinate",
    title: "Building Legal AI That Doesn't Hallucinate",
    excerpt:
      "How we engineered zero-hallucination citation enforcement in SnowLex \u2014 and why most legal AI tools get this wrong.",
    content:
      "<p>Most AI-powered legal tools treat law as plain text. They feed documents into an LLM, ask it a question, and return whatever the model generates. This is fundamentally dangerous in legal contexts.</p><p>At SnowLex, we took a different approach...</p><h2>The Problem</h2><p>Legal professionals need two things from AI: <strong>accuracy</strong> and <strong>traceability</strong>. An answer without a citation is worse than no answer at all.</p><h2>Our Approach</h2><p>We built a RAG pipeline that enforces citation grounding at every step. Every claim in a response must trace back to a specific document, section, and paragraph.</p><h2>Results</h2><ul><li>100% citation-backed answers</li><li>90% reduction in research time</li><li>2M+ documents indexed and searchable</li></ul><p>The key insight: in legal AI, the retrieval system matters more than the generation model.</p>",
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
      "The journey of building a wearable health monitoring system \u2014 from hardware prototyping to a full-stack medical platform.",
    content:
      "<p>RMTS started as a simple question: how can we help rheumatoid arthritis patients stay connected with their doctors between visits?</p><p>The answer turned into a full-stack system spanning custom hardware, mobile apps, web dashboards, and AI reporting.</p><h2>The Hardware Challenge</h2><p>Integrating motion sensors, flex sensors, PPG, and pressure sensors into a wearable glove that's both accurate and comfortable.</p><h2>The Software Stack</h2><p>Flutter for the patient-facing mobile app. Next.js for the doctor dashboard. ESP32 for the hardware controller. BLE for communication.</p><h2>Validation</h2><p>RMTS ranked 8th at Technofest out of 13,000+ projects \u2014 validating both the technical approach and the medical value.</p>",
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

export default async function BlogPage() {
  let posts: BlogPost[] = SEED_POSTS;
  try {
    const dbPosts = await getPosts();
    if (dbPosts.length > 0) posts = dbPosts;
  } catch {
    // Fallback to hardcoded data
  }

  return (
    <>
      <BlogHero />

      <section className="px-6 md:px-12 pb-32">
        <div className="max-w-[1200px] mx-auto">
          <PostGrid posts={posts} />
        </div>
      </section>
    </>
  );
}
