"use client";

import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useLocale } from "@/lib/locale-context";
import type { Project } from "@/lib/types";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { t } = useLocale();

  return (
    <Link href={`/portfolio/${project.slug}`}>
      <Card className="h-full group">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-4 bg-mawj-dark-border">
          {project.thumbnail && (
            <Image
              src={project.thumbnail}
              alt={project.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
        </div>
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="purple">
            {project.project_type === "case-study"
              ? t("Case Study", "دراسة حالة")
              : t("Our Product", "منتجنا")}
          </Badge>
          {project.categories.slice(0, 2).map((cat) => (
            <Badge key={cat}>{cat}</Badge>
          ))}
        </div>
        <h3 className="font-display font-semibold text-lg mb-2">
          {project.title}
        </h3>
        <p className="text-sm text-mawj-text-secondary leading-relaxed mb-4 line-clamp-2">
          {project.short_description}
        </p>
        <div className="flex flex-wrap gap-2">
          {project.tech_stack.slice(0, 4).map((tech) => (
            <Badge key={tech}>{tech}</Badge>
          ))}
          {project.tech_stack.length > 4 && (
            <Badge>+{project.tech_stack.length - 4}</Badge>
          )}
        </div>
      </Card>
    </Link>
  );
}
