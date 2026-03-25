"use client";

import { useState } from "react";
import { PostCard } from "./PostCard";
import { CategoryFilter } from "./CategoryFilter";
import type { BlogPost } from "@/lib/types";

interface PostGridProps {
  posts: BlogPost[];
}

export function PostGrid({ posts }: PostGridProps) {
  const [category, setCategory] = useState("all");

  const categories = [...new Set(posts.map((p) => p.category))];
  const filtered =
    category === "all"
      ? posts
      : posts.filter((p) => p.category === category);

  if (posts.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-mawj-text-secondary text-lg mb-2">
          Coming Soon
        </p>
        <p className="text-sm text-mawj-gray">
          We&apos;re working on our first articles. Check back soon.
        </p>
      </div>
    );
  }

  return (
    <div>
      {categories.length > 1 && (
        <div className="mb-8">
          <CategoryFilter
            categories={categories}
            active={category}
            onChange={setCategory}
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
