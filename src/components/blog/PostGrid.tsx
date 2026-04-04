"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  const categoryCounts = categories.reduce(
    (acc, cat) => {
      acc[cat] = posts.filter((p) => p.category === cat).length;
      return acc;
    },
    {} as Record<string, number>
  );

  const filtered =
    category === "all"
      ? posts
      : posts.filter((p) => p.category === category);

  const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * POSTS_PER_PAGE,
    page * POSTS_PER_PAGE
  );

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setPage(1);
  };

  if (posts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-32"
      >
        <p className="text-white text-2xl font-display font-bold mb-3">
          {t("Coming Soon", "\u0642\u0631\u064a\u0628\u064b\u0627")}
        </p>
        <p className="text-base text-mawj-text-secondary max-w-md mx-auto">
          {t(
            "We're working on our first articles. Check back soon.",
            "\u0646\u0639\u0645\u0644 \u0639\u0644\u0649 \u0645\u0642\u0627\u0644\u0627\u062a\u0646\u0627 \u0627\u0644\u0623\u0648\u0644\u0649. \u0639\u062f \u0642\u0631\u064a\u0628\u064b\u0627."
          )}
        </p>
      </motion.div>
    );
  }

  return (
    <div>
      {/* Category filter */}
      {categories.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-14"
        >
          <CategoryFilter
            categories={categories}
            active={category}
            onChange={handleCategoryChange}
            counts={categoryCounts}
          />
        </motion.div>
      )}

      {/* Results count */}
      <motion.p
        key={category}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm text-mawj-gray mb-8"
      >
        {filtered.length}{" "}
        {t(
          filtered.length === 1 ? "article" : "articles",
          filtered.length === 1 ? "\u0645\u0642\u0627\u0644" : "\u0645\u0642\u0627\u0644\u0627\u062a"
        )}
      </motion.p>

      {/* Post grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={category + page}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16"
        >
          {paginated.map((post, i) => (
            <PostCard key={post.id} post={post} index={i} />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-3 mt-16"
        >
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="text-sm text-mawj-text-secondary hover:text-mawj-purple transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            aria-label={t("Previous page", "\u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629")}
          >
            &larr;
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => setPage(num)}
              className={`w-10 h-10 flex items-center justify-center text-sm font-medium transition-colors cursor-pointer ${
                page === num
                  ? "text-mawj-purple border-b-2 border-mawj-purple"
                  : "text-mawj-text-secondary hover:text-white"
              }`}
            >
              {num}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="text-sm text-mawj-text-secondary hover:text-mawj-purple transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            aria-label={t("Next page", "\u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629")}
          >
            &rarr;
          </button>
        </motion.div>
      )}
    </div>
  );
}
