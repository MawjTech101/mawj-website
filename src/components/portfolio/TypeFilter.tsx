"use client";

type FilterValue = "all" | "case-study" | "product";

interface TypeFilterProps {
  active: FilterValue;
  onChange: (value: FilterValue) => void;
}

const FILTERS: { label: string; value: FilterValue }[] = [
  { label: "All", value: "all" },
  { label: "Case Studies", value: "case-study" },
  { label: "Our Products", value: "product" },
];

export function TypeFilter({ active, onChange }: TypeFilterProps) {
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
