import type { MetadataRoute } from "next";
import { getProjects } from "@/services/portfolio.service";
import { getPosts } from "@/services/blog.service";

const BASE_URL = "https://mawjtech.com";

const FALLBACK_PROJECT_SLUGS = ["snowlex", "rmts", "plant-ai"];
const FALLBACK_POST_SLUGS = [
  "building-legal-ai-that-doesnt-hallucinate",
  "from-sensors-to-software-rmts",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/services`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/portfolio`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/plantai/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/plantai/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  // Dynamic project pages
  let projectSlugs: string[] = FALLBACK_PROJECT_SLUGS;
  try {
    const projects = await getProjects();
    if (projects.length > 0) {
      projectSlugs = projects.map((p) => p.slug);
    }
  } catch {
    // Supabase unavailable — use fallback slugs
  }

  const projectPages: MetadataRoute.Sitemap = projectSlugs.map((slug) => ({
    url: `${BASE_URL}/portfolio/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // Dynamic blog pages
  let postSlugs: string[] = FALLBACK_POST_SLUGS;
  try {
    const posts = await getPosts();
    if (posts.length > 0) {
      postSlugs = posts.map((p) => p.slug);
    }
  } catch {
    // Supabase unavailable — use fallback slugs
  }

  const blogPages: MetadataRoute.Sitemap = postSlugs.map((slug) => ({
    url: `${BASE_URL}/blog/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticPages, ...projectPages, ...blogPages];
}
