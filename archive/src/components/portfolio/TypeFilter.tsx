"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

type FilterValue = "all" | "case-study" | "product";

interface TypeFilterProps {
  active: FilterValue;
  onChange: (value: FilterValue) => void;
  counts?: { all: number; "case-study": number; product: number };
}

export function TypeFilter({ active, onChange, counts }: TypeFilterProps) {
  const { t } = useLocale();

  const FILTERS: { label: string; value: FilterValue }[] = [
    { label: t("All", "الكل"), value: "all" },
    { label: t("Case Studies", "دراسات حالة"), value: "case-study" },
    { label: t("Products", "منتجاتنا"), value: "product" },
  ];

  return (
    <div className="flex items-center gap-8">
      {FILTERS.map((filter) => {
        const isActive = active === filter.value;
        const count = counts?.[filter.value];

        return (
          <button
            key={filter.value}
            onClick={() => onChange(filter.value)}
            className={`relative pb-3 text-base font-medium transition-colors duration-200 cursor-pointer ${
              isActive
                ? "text-white"
                : "text-mawj-text-secondary hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              {filter.label}
              {count !== undefined && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? "text-mawj-purple" : "text-mawj-gray"
                  }`}
                >
                  {count}
                </span>
              )}
            </span>

            {/* Underline indicator */}
            {isActive && (
              <motion.div
                layoutId="activeFilter"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-mawj-purple"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
