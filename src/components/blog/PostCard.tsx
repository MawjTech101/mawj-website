"use client";

import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useLocale } from "@/lib/locale-context";
import type { BlogPost } from "@/lib/types";

interface PostCardProps {
  post: BlogPost;
}

export function PostCard({ post }: PostCardProps) {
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
    <Link href={`/blog/${post.slug}`}>
      <Card className="h-full group">
        {post.featured_image && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-4 bg-mawj-dark-border">
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="flex items-center gap-3 mb-3">
          <Badge variant="purple">{post.category}</Badge>
          <span className="text-xs text-mawj-gray">{date}</span>
          {post.reading_time && (
            <span className="text-xs text-mawj-gray">
              {post.reading_time} {t("min read", "د قراءة")}
            </span>
          )}
        </div>
        <h3 className="font-display font-semibold text-lg mb-2 group-hover:text-mawj-purple transition-colors">
          {post.title}
        </h3>
        <p className="text-sm text-mawj-text-secondary leading-relaxed line-clamp-3">
          {post.excerpt}
        </p>
      </Card>
    </Link>
  );
}
