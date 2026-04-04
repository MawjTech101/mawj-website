"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

interface CategoryFilterProps {
  categories: string[];
  active: string;
  onChange: (category: string) => void;
  counts?: Record<string, number>;
}

export function CategoryFilter({
  categories,
  active,
  onChange,
  counts,
}: CategoryFilterProps) {
  const { t } = useLocale();

  const allItems = [
    { key: "all", label: t("All", "\u0627\u0644\u0643\u0644") },
    ...categories.map((cat) => ({ key: cat, label: cat })),
  ];

  return (
    <div className="flex items-center gap-8">
      {allItems.map((item) => {
        const isActive = active === item.key;
        const count = item.key === "all" ? undefined : counts?.[item.key];

        return (
          <button
            key={item.key}
            onClick={() => onChange(item.key)}
            className={`relative pb-3 text-base font-medium transition-colors duration-200 cursor-pointer ${
              isActive
                ? "text-white"
                : "text-mawj-text-secondary hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              {item.label}
              {count !== undefined && (
                <span
                  className={`text-xs font-mono ${
                    isActive ? "text-mawj-purple" : "text-mawj-gray"
                  }`}
                >
                  {count}
                </span>
              )}
            </span>

            {/* Underline indicator */}
            {isActive && (
              <motion.span
                layoutId="category-tab"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-mawj-purple"
                transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
