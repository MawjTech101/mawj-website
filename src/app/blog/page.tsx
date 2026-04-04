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
      "The journey of building a wearable health monitoring system \u2014 from hardware prototyping to a full-stack medical platform.",
    content:
      "# From Sensors to Software: Building RMTS\n\nRMTS started as a simple question: how can we help rheumatoid arthritis patients stay connected with their doctors between visits?\n\nThe answer turned into a full-stack system spanning custom hardware, mobile apps, web dashboards, and AI reporting.\n\n## The Hardware Challenge\n\nIntegrating motion sensors, flex sensors, PPG, and pressure sensors into a wearable glove that's both accurate and comfortable.\n\n## The Software Stack\n\nFlutter for the patient-facing mobile app. Next.js for the doctor dashboard. ESP32 for the hardware controller. BLE for communication.\n\n## Validation\n\nRMTS ranked 8th at Technofest out of 13,000+ projects \u2014 validating both the technical approach and the medical value.",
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
      "You've built a promising machine learning model, trained it on thousands of rows, and deployed it, only to find that it fails miserably in production. The culprit is often not your model architecture; it's your **data**.\n\nIn the age of data science, we constantly hear about data analysis, data engineering, data preprocessing, and big data. But what kind of \"data\" are we really working with, and how can we truly learn from it?\n\n## First, What Is Data?\n\nAt its core, data is information or signals collected from the world around us. With the rise of the internet, smart devices, and social media, data has exploded in volume, variety, and velocity. This explosion gave birth to big data and made data the fuel for machine learning (ML).\n\nWithout data, machines simply cannot learn. Data is the foundation for **predictions**, **pattern recognition**, and **decision-making** in every ML pipeline, from chatbots to self-driving cars.\n\n## Mistake #1: You Don't Really Understand Your Data\n\nNo matter how well you think you know your data, you don't — not until you've explored it thoroughly. Many developers jump into modeling after a few `.head()` and `.describe()` calls in pandas. But **assumptions kill models**.\n\n### What to do:\n\n1. Perform Exploratory Data Analysis (EDA) with tools like `pandas-profiling`, `Sweetviz`, `seaborn` and `matplotlib`.\n2. Visualize distributions, missing values, outliers, and correlations.\n3. Understand **context**: Who collected this data? How? Why?\n\n> \"Always start with the data. Not with the model.\" — Andrew Ng\n\n## Mistake #2: Cleaning Without Understanding\n\nYes, data cleaning is crucial. But over-cleaning can remove essential signals or worse, distort your data's meaning.\n\n**Example:** One developer filtered out all \"anomalous\" values in a healthcare dataset without realizing those anomalies were indicators of rare but dangerous conditions. The model became blind to edge cases.\n\n### What to do:\n\n1. Before removing, ask: **Is this really noise, or is it a signal?**\n2. Always keep a copy of your **raw data**.\n3. Document all cleaning steps; use notebooks or Data Version Control (DVC).\n\n## Mistake #3: Using Irrelevant or Non-Representative Data\n\nYour model is only as good as the data it learns from. If you're building a sentiment analysis model for Arabic, don't train it on English-only reviews. If you're building for a global audience, don't rely solely on US-based data.\n\nThis is especially critical when dealing with languages other than English. Modern ML models often rely on **vector embeddings** to represent text meaning, but most open-source models are optimized for English. Blindly applying them to foreign-language datasets often leads to **semantic loss** or poor performance.\n\n### What to do:\n\n- Always use **language-specific** or **multilingual models** that preserve **semantic meaning** across languages.\n- Validate that your data is **representative** of your use case.\n- Be wary of **biases** and **imbalanced datasets**.\n- For vector search tasks, evaluate multilingual embedding models (e.g., `sentence-transformers`, `LaBSE`, or `XLM-R`).\n- Run **semantic similarity tests** and **retrieval benchmarks** before production.\n\n## Mistake #4: Believing \"More Data\" Always Solves Everything\n\nIt's tempting to assume more data equals better model. And often, that's true — but not always. How accurate is the **data** you have? Poorly labeled or irrelevant data can hurt performance and waste resources.\n\n### What to do:\n\n- Prioritize **high-quality**, **well-labeled** data.\n- Use **active learning** to label only the most informative samples.\n- Leverage small, curated datasets before scaling up.\n\n**Quality > Quantity**, especially when resources are limited.\n\n## Mistake #5: Rushing the Data Pipeline\n\nIn a rush to build, many teams cut corners in data processing. But sloppy pipelines are hard to debug and scale, especially when your model fails in production.\n\nA model trained on poorly prepared data is like a student learning from a messy textbook — full of errors, missing pages, and broken logic. No matter how fancy your model architecture is, garbage in still means garbage out.\n\nDon't treat data processing as a side task. It's your **model's foundation**.\n\n### What to do:\n\n- Design **modular, reproducible, and testable** pipelines.\n- Use orchestration tools like Apache Airflow, MLflow, or Prefect.\n- Monitor for data drift and pipeline failures throughout the lifecycle.\n- Document preprocessing steps so others (and future-you) can reproduce them.\n\n## Mistake #6: Ignoring Early Overfitting\n\n**Overfitting** is when your model learns the **noise** in your training data rather than the true **signal**. It performs well on the training set but poorly on unseen data.\n\nWhen I first trained a neural network using MobileNetV2 on the ImageNet dataset, I noticed something odd: my training accuracy was high, but the validation accuracy lagged behind significantly. It turned out to be overfitting — and that was actually a good thing. It gave me a starting point to understand what the model was learning and how to improve it through regularization, data augmentation, and tuning.\n\nWhen your model first overfits, that's not failure — that's **insight**!\n\n### What to do:\n\n- Watch learning curves (train vs. val accuracy/loss).\n- Use tools like TensorBoard or Weights & Biases to track performance.\n\n## Mistake #7: Assuming Data Is Perfect\n\nReal-world data is always messy. Expect missing values, inconsistent formats, noisy labels, and human errors. Real-world data is dirty, incomplete, and rarely ready for modeling — and that's okay.\n\n## Conclusion\n\nMachine learning success isn't just about powerful models or fancy APIs. It's about your relationship with **data**. Treat your data like a living, evolving entity.\n\nWhen in doubt, return to the basics:\n\n- **Is my data trustworthy?**\n- **Does it reflect reality?**\n- **What assumptions am I making?**\n\nBy avoiding these common mistakes, you'll build more reliable, ethical, and impactful machine learning systems — the kind that actually work in the real world.",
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
