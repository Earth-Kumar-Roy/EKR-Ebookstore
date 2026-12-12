import type { BookCategory } from '../types/store';

export type FilterCategory = 'All' | BookCategory;

interface CategoryFilterProps {
  selected: FilterCategory;
  onSelect: (category: FilterCategory) => void;
  counts: Record<FilterCategory, number>;
}

const CATEGORIES: Array<{ value: FilterCategory; label: string }> = [
  { value: 'All', label: 'All Titles' },
  { value: 'JEE/NEET', label: 'JEE / NEET' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Trading', label: 'Trading & Markets' },
  { value: 'Test', label: 'Sample / ₹1' },
];

export function CategoryFilter({ selected, onSelect, counts }: CategoryFilterProps) {
  return (
    <div
      role="tablist"
      aria-label="Book categories"
      className="flex flex-wrap items-center gap-2 border-b border-stone-300 pb-4"
    >
      {CATEGORIES.map(({ value, label }) => {
        const isActive = selected === value;
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(value)}
            className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              isActive
                ? 'border-stone-900 bg-stone-900 text-stone-50'
                : 'border-stone-300 bg-white text-stone-700 hover:border-stone-500 hover:text-stone-950'
            }`}
          >
            <span>{label}</span>
            <span
              className={`tabular-nums text-xs ${
                isActive ? 'text-stone-300' : 'text-stone-500'
              }`}
            >
              ({counts[value]})
            </span>
          </button>
        );
      })}
    </div>
  );
}