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
  const [filter, setFilter] = useState<"all" | "case-study" | "product">(
    "all"
  );
  const { t } = useLocale();

  const filtered =
    filter === "all"
      ? projects
      : projects.filter((p) => p.project_type === filter);

  const counts = {
    all: projects.length,
    "case-study": projects.filter((p) => p.project_type === "case-study")
      .length,
    product: projects.filter((p) => p.project_type === "product").length,
  };

  return (
    <div>
      <div className="mb-14">
        <TypeFilter active={filter} onChange={setFilter} counts={counts} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, i) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{
                duration: 0.4,
                delay: i * 0.06,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Empty state */}
      <AnimatePresence>
        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center py-32"
          >
            <p className="text-mawj-text-secondary text-base">
              {t(
                "No projects in this category yet.",
                "لا توجد مشاريع في هذه الفئة بعد."
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
