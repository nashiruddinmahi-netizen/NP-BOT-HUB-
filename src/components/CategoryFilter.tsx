import React from 'react';
import { CATEGORIES } from '../data/categories';
import { BotCategoryName } from '../types/bot';

interface CategoryFilterProps {
  selectedCategory: BotCategoryName | 'All';
  onSelectCategory: (category: BotCategoryName | 'All') => void;
  counts?: Partial<Record<BotCategoryName | 'All', number>>;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
  counts,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Filter bots by category"
      className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
    >
      <button
        type="button"
        role="tab"
        aria-selected={selectedCategory === 'All'}
        onClick={() => onSelectCategory('All')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          selectedCategory === 'All'
            ? 'bg-[#0A192F] text-white dark:bg-[#2563EB] dark:text-white'
            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
        }`}
      >
        <span>All Categories</span>
        {counts?.All !== undefined && (
          <span className="font-mono text-[11px] opacity-75 tabular-nums">{counts.All}</span>
        )}
      </button>

      {CATEGORIES.map((category) => {
        const isActive = selectedCategory === category.name;
        const count = counts?.[category.name];
        return (
          <button
            key={category.slug}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(category.name)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isActive
                ? 'bg-[#0A192F] text-white dark:bg-[#2563EB] dark:text-white'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
            }`}
          >
            <span>{category.name}</span>
            {count !== undefined && (
              <span className="font-mono text-[11px] opacity-75 tabular-nums">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
