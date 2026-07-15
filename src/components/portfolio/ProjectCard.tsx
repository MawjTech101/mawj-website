"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/lib/locale-context";
import type { Project } from "@/lib/types";

// Background color for logo-type (PNG) thumbnails; white unless overridden per project
export const LOGO_CARD_BG: Record<string, string> = {
  otolat: "#F7F2E9",
};

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { t } = useLocale();

  return (
    <Link href={`/portfolio/${project.slug}`} className="block group h-full">
      <div className="relative h-full overflow-hidden transition-all duration-300">
        {/* Image -- minimal container with very thin border */}
        <div
          className="relative w-full aspect-[16/10] overflow-hidden rounded-lg border border-white/[0.06] mb-5"
          style={
            project.thumbnail && /\.png(\?.*)?$/i.test(project.thumbnail)
              ? { background: LOGO_CARD_BG[project.slug] ?? "#ffffff" }
              : undefined
          }
        >
          {project.thumbnail ? (
            <Image
              src={project.thumbnail}
              alt={t(project.title, project.title_ar || project.title)}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className={`transition-transform duration-500 group-hover:scale-105 ${
                /\.png(\?.*)?$/i.test(project.thumbnail)
                  ? "object-contain p-8"
                  : "object-cover"
              }`}
            />
          ) : (
            <div className="absolute inset-0 bg-mawj-dark-surface/50 flex items-center justify-center">
              <span className="text-mawj-gray text-sm font-mono">
                {t("No preview", "بدون معاينة")}
              </span>
            </div>
          )}

          {/* Type badge overlay */}
          <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3">
            <span
              className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold tracking-wide rounded-md backdrop-blur-md"
              style={{
                background: `${project.color || "#A855F7"}15`,
                color: project.color || "#A855F7",
              }}
            >
              {project.project_type === "case-study"
                ? t("Case Study", "دراسة حالة")
                : t("Product", "منتج")}
            </span>
          </div>

          {/* Color accent line at bottom of image */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[2px] opacity-60"
            style={{ background: project.color || "#A855F7" }}
          />
        </div>

        {/* Content -- flows openly, no card */}
        <div className="flex flex-col flex-1">
          {/* Categories */}
          <div className="flex items-center gap-3 mb-3">
            {project.categories.slice(0, 3).map((cat) => (
              <span
                key={cat}
                className="text-xs font-mono text-mawj-gray"
              >
                {cat}
              </span>
            ))}
          </div>

          {/* Title */}
          <h3 className="font-display font-bold text-xl mb-3 leading-snug group-hover:text-mawj-purple transition-colors duration-200">
            {t(project.title, project.title_ar || project.title)}
          </h3>

          {/* Description */}
          <p className="text-sm text-mawj-text-secondary leading-relaxed mb-5 line-clamp-2">
            {t(
              project.short_description,
              project.short_description_ar || project.short_description
            )}
          </p>

          {/* Tech stack -- simple inline text */}
          <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-4 border-t border-white/[0.06]">
            {project.tech_stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="text-xs font-mono text-mawj-text-secondary/50"
              >
                {tech}
              </span>
            ))}
            {project.tech_stack.length > 4 && (
              <span className="text-xs font-mono text-mawj-gray">
                +{project.tech_stack.length - 4}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
