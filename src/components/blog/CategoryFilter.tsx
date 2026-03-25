"use client";

import { useLocale } from "@/lib/locale-context";

interface CategoryFilterProps {
  categories: string[];
  active: string;
  onChange: (category: string) => void;
}

export function CategoryFilter({
  categories,
  active,
  onChange,
}: CategoryFilterProps) {
  const { t } = useLocale();

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange("all")}
        className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
          active === "all"
            ? "bg-mawj-purple text-white"
            : "bg-mawj-dark-surface text-mawj-text-secondary border border-mawj-dark-border hover:border-mawj-purple hover:text-mawj-purple"
        }`}
      >
        {t("All", "الكل")}
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
            active === cat
              ? "bg-mawj-purple text-white"
              : "bg-mawj-dark-surface text-mawj-text-secondary border border-mawj-dark-border hover:border-mawj-purple hover:text-mawj-purple"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
