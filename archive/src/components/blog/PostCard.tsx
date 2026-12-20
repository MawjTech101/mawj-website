"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";
import type { BlogPost } from "@/lib/types";

interface PostCardProps {
  post: BlogPost;
  index?: number;
}

export function PostCard({ post, index = 0 }: PostCardProps) {
  const { t, locale } = useLocale();

  const date = new Date(post.published_at).toLocaleDateString(
    locale === "ar" ? "ar-SA" : "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: "easeOut" }}
    >
      <Link href={`/blog/${post.slug}`} className="block group h-full">
        <article className="relative h-full">
          {/* Image -- minimal container */}
          {post.featured_image ? (
            <div className="relative w-full aspect-[16/9] overflow-hidden rounded-lg border border-white/[0.06] mb-5">
              <Image
                src={post.featured_image}
                alt={post.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Category badge on image */}
              <div className="absolute top-4 left-4">
                <span className="text-xs font-semibold text-mawj-purple bg-black/50 backdrop-blur-sm px-3 py-1 rounded-md">
                  {post.category}
                </span>
              </div>
            </div>
          ) : (
            <div className="relative w-full aspect-[16/9] bg-mawj-purple/5 rounded-lg flex items-center justify-center mb-5 border border-white/[0.06]">
              <svg
                className="w-8 h-8 text-mawj-purple/30"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                />
              </svg>
              <div className="absolute top-4 left-4">
                <span className="text-xs font-semibold text-mawj-purple">
                  {post.category}
                </span>
              </div>
            </div>
          )}

          {/* Content -- open flowing text */}
          <div>
            {/* Meta row */}
            <div className="flex items-center gap-3 mb-3 text-xs text-mawj-gray">
              <span>{date}</span>
              {post.reading_time && (
                <>
                  <span className="text-mawj-dark-border">/</span>
                  <span>
                    {post.reading_time} {t("min read", "\u062f \u0642\u0631\u0627\u0621\u0629")}
                  </span>
                </>
              )}
            </div>

            {/* Title */}
            <h3 className="font-display font-bold text-xl leading-snug mb-3 text-white group-hover:text-mawj-purple transition-colors duration-200">
              {locale === "ar" && post.title_ar ? post.title_ar : post.title}
            </h3>

            {/* Excerpt */}
            <p className="text-sm text-mawj-text-secondary leading-relaxed line-clamp-2 mb-4">
              {locale === "ar" && post.excerpt_ar
                ? post.excerpt_ar
                : post.excerpt}
            </p>

            {/* Author */}
            <span className="text-xs text-mawj-gray">{post.author}</span>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}
