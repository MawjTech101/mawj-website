import type { BlogPost } from "@/lib/types";

export async function fetchPosts(category?: string): Promise<BlogPost[]> {
  const params = category && category !== "all" ? `?category=${category}` : "";
  const res = await fetch(`/api/blog${params}`);
  if (!res.ok) throw new Error("Failed to fetch posts");
  return res.json();
}

export async function fetchPost(slug: string): Promise<BlogPost> {
  const res = await fetch(`/api/blog?slug=${slug}`);
  if (!res.ok) throw new Error("Failed to fetch post");
  return res.json();
}
