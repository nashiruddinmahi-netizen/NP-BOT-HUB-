import React, { useMemo, useState } from 'react';
import { ArrowLeft, LayoutGrid, List } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BotCard } from '../components/BotCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { SelectDropdown, SelectOption } from '../components/SelectDropdown';
import { useDirectory } from '../context/DirectoryContext';
import { CATEGORIES, getCategoryBySlug } from '../data/categories';
import { useDocumentSeo } from '../hooks/useDocumentSeo';

const CATEGORY_SORT_OPTIONS: SelectOption<'newest' | 'az'>[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'az', label: 'Name A – Z' },
];

export const CategoryPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { bots, loading } = useDirectory();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'az'>('newest');

  const category = getCategoryBySlug(slug);

  useDocumentSeo({
    title: category
      ? `${category.name} Telegram Bots – NP BOT HUB`
      : 'Category Not Found – NP BOT HUB',
    description: category
      ? category.description
      : 'Browse verified Telegram bot categories on NP BOT HUB.',
    path: `/category/${slug}/`,
  });

  const categoryBots = useMemo(() => {
    if (!category) return [];
    const list = bots.filter((b) => b.category === category.name);
    if (sortBy === 'az') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [bots, category, sortBy]);

  if (!category) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Category not found"
          description="The requested bot category does not exist in the NP BOT HUB directory."
          actionLabel="Explore All Categories"
          onAction={() => {}}
          secondaryAction={
            <Link
              to="/explore/"
              className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
            >
              Go to Explore Directory
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Category Editorial Banner */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 sm:p-8">
        <Link
          to="/explore/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D4ED8] dark:text-slate-400 dark:hover:text-[#38BDF8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Directory</span>
        </Link>

        <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] dark:text-[#38BDF8]">
              Category Collection
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0A192F] dark:text-white sm:text-4xl">
              {category.name}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {category.description}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <SelectDropdown
              ariaLabel="Sort category bots"
              size="sm"
              align="right"
              value={sortBy}
              onChange={setSortBy}
              options={CATEGORY_SORT_OPTIONS}
              className="min-w-[140px]"
            />

            <div className="inline-flex h-10 items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] p-1">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#0A192F] text-white dark:bg-[#2563EB]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#0A192F] text-white dark:bg-[#2563EB]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Switcher Strip */}
        <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pt-4 border-t border-slate-100 dark:border-slate-800">
          {CATEGORIES.map((c) => {
            const active = c.slug === category.slug;
            return (
              <Link
                key={c.slug}
                to={`/category/${c.slug}/`}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0A192F] text-white dark:bg-[#2563EB]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {c.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Category Bot Grid */}
      <div className="mt-8">
        {loading ? (
          <LoadingState count={3} />
        ) : categoryBots.length === 0 ? (
          <EmptyState
            title={`No bots published in ${category.name} yet`}
            description="Be the first contributor to submit a verified Telegram bot to this category."
            actionLabel="Submit a Bot"
            onAction={() => {}}
            secondaryAction={
              <Link
                to="/submit/"
                className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
              >
                Submit Bot Now
              </Link>
            }
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categoryBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} variant="grid" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {categoryBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} variant="list" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
