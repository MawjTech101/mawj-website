"use client";

import { useState } from "react";
import { PostCard } from "./PostCard";
import { CategoryFilter } from "./CategoryFilter";
import { useLocale } from "@/lib/locale-context";
import type { BlogPost } from "@/lib/types";

interface PostGridProps {
  posts: BlogPost[];
}

const POSTS_PER_PAGE = 6;

export function PostGrid({ posts }: PostGridProps) {
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const { t } = useLocale();

  const categories = [...new Set(posts.map((p) => p.category))];
  const filtered =
    category === "all"
      ? posts
      : posts.filter((p) => p.category === category);

  const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * POSTS_PER_PAGE,
    page * POSTS_PER_PAGE
  );

  // Reset to page 1 when category changes
  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setPage(1);
  };

  if (posts.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-mawj-text-secondary text-lg mb-2">
          {t("Coming Soon", "قريبًا")}
        </p>
        <p className="text-sm text-mawj-gray">
          {t(
            "We're working on our first articles. Check back soon.",
            "نعمل على مقالاتنا الأولى. عد قريبًا."
          )}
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
            onChange={handleCategoryChange}
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginated.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-10">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-mawj-dark-border text-mawj-text-secondary hover:border-mawj-purple hover:text-mawj-purple transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-mawj-dark-border disabled:hover:text-mawj-text-secondary"
          >
            {t("Previous", "السابق")}
          </button>
          <span className="text-sm text-mawj-text-secondary">
            {t(`Page ${page} of ${totalPages}`, `صفحة ${page} من ${totalPages}`)}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-mawj-dark-border text-mawj-text-secondary hover:border-mawj-purple hover:text-mawj-purple transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-mawj-dark-border disabled:hover:text-mawj-text-secondary"
          >
            {t("Next", "التالي")}
          </button>
        </div>
      )}
    </div>
  );
}
