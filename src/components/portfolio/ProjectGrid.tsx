"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProjectCard } from "./ProjectCard";
import { TypeFilter } from "./TypeFilter";
import { useLocale } from "@/lib/locale-context";
import type { Project } from "@/lib/types";

interface ProjectGridProps {
  projects: Project[];
}

export function ProjectGrid({ projects }: ProjectGridProps) {
  const [filter, setFilter] = useState<"all" | "case-study" | "product">("all");
  const { t } = useLocale();

  const filtered =
    filter === "all"
      ? projects
      : projects.filter((p) => p.project_type === filter);

  return (
    <div>
      <div className="mb-8">
        <TypeFilter active={filter} onChange={setFilter} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filtered.map((project) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-mawj-text-secondary">
            {t("No projects in this category yet.", "لا توجد مشاريع في هذه الفئة بعد.")}
          </p>
        </div>
      )}
    </div>
  );
}
