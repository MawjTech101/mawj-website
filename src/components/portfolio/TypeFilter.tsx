"use client";

import { useLocale } from "@/lib/locale-context";

type FilterValue = "all" | "case-study" | "product";

interface TypeFilterProps {
  active: FilterValue;
  onChange: (value: FilterValue) => void;
}

export function TypeFilter({ active, onChange }: TypeFilterProps) {
  const { t } = useLocale();

  const FILTERS: { label: string; value: FilterValue }[] = [
    { label: t("All", "الكل"), value: "all" },
    { label: t("Case Studies", "دراسات حالة"), value: "case-study" },
    { label: t("Our Products", "منتجاتنا"), value: "product" },
  ];

  return (
    <div className="flex gap-2">
      {FILTERS.map((filter) => (
        <button
          key={filter.value}
          onClick={() => onChange(filter.value)}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
            active === filter.value
              ? "bg-mawj-purple text-white"
              : "bg-mawj-dark-surface text-mawj-text-secondary border border-mawj-dark-border hover:border-mawj-purple hover:text-mawj-purple"
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
