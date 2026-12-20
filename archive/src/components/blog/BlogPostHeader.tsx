"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";
import type { BlogPost } from "@/lib/types";

interface BlogPostHeaderProps {
  post: BlogPost;
  date: string;
}

export function BlogPostHeader({ post, date }: BlogPostHeaderProps) {
  const { t, locale } = useLocale();

  return (
    <header className="relative pt-36 pb-16 px-6 md:px-12 overflow-hidden">
      {/* Subtle purple glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-mawj-purple/[0.04] rounded-full blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-[720px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* Meta row -- open text, no badges */}
          <div className="flex items-center gap-4 mb-8">
            <span className="text-xs font-semibold text-mawj-purple uppercase tracking-wider">
              {post.category}
            </span>
            <span className="text-sm text-mawj-gray">{date}</span>
            {post.reading_time && (
              <>
                <span className="text-mawj-dark-border">/</span>
                <span className="text-sm text-mawj-gray">
                  {post.reading_time} {t("min read", "\u062f \u0642\u0631\u0627\u0621\u0629")}
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h1 className="font-display font-bold text-[clamp(36px,6vw,56px)] leading-[1.1] tracking-tight mb-8">
            {locale === "ar" && post.title_ar ? post.title_ar : post.title}
          </h1>

          {/* Author */}
          <div className="flex items-center gap-4 mb-12">
            <div className="w-10 h-10 rounded-full bg-mawj-purple/15 flex items-center justify-center text-sm font-semibold text-mawj-purple">
              {post.author
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{post.author}</p>
              <p className="text-xs text-mawj-gray">
                {t("Author", "\u0627\u0644\u0643\u0627\u062a\u0628")}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Featured image */}
        {post.featured_image && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="relative w-full aspect-video rounded-lg overflow-hidden border border-white/[0.06]"
          >
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </motion.div>
        )}
      </div>
    </header>
  );
}
