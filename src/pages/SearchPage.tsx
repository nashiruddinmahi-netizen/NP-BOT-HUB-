import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BotCard } from '../components/BotCard';
import { CategoryFilter } from '../components/CategoryFilter';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { SearchBar } from '../components/SearchBar';
import { useDirectory } from '../context/DirectoryContext';
import { CATEGORIES } from '../data/categories';
import { useDocumentSeo } from '../hooks/useDocumentSeo';
import { BotCategoryName } from '../types/bot';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<BotCategoryName | 'All'>('All');
  const { bots, loading } = useDirectory();

  useDocumentSeo({
    title: query ? `Search "${query}" – NP BOT HUB` : 'Search Telegram Bots – NP BOT HUB',
    description:
      'Search Telegram bots by name, @username, category, capabilities, or tags across NP BOT HUB.',
    path: '/search/',
  });

  const matchingCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CATEGORIES.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.tagline.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
    );
  }, [query]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bots.filter((bot) => {
      if (selectedCategory !== 'All' && bot.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        bot.name.toLowerCase().includes(q) ||
        bot.telegram_username.toLowerCase().includes(q) ||
        bot.description.toLowerCase().includes(q) ||
        bot.category.toLowerCase().includes(q) ||
        bot.tags.some((t) => t.toLowerCase().includes(q)) ||
        bot.features.some((f) => f.toLowerCase().includes(q)) ||
        bot.capabilities.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [bots, query, selectedCategory]);

  const handleQuerySubmit = (next: string) => {
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next.trim() });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A192F] dark:text-white">
          Search NP BOT HUB
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Match bots by display name, Telegram @username, category, capability, or tag.
        </p>

        <div className="mt-6">
          <SearchBar
            value={query}
            onChange={(next) => {
              setQuery(next);
              if (next.trim()) {
                setSearchParams({ q: next.trim() }, { replace: true });
              } else {
                setSearchParams({}, { replace: true });
              }
            }}
            onSubmitSearch={handleQuerySubmit}
            showSuggestions
            size="lg"
          />
        </div>
      </div>

      {/* Category Matching */}
      {matchingCategories.length > 0 && (
        <div className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5">
          <h2 className="font-display text-sm font-semibold text-[#0A192F] dark:text-white">
            Matching Categories
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matchingCategories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}/`}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#070E1A] p-3.5 hover:border-[#1D4ED8]/40 dark:hover:border-[#38BDF8]/40 transition-colors"
              >
                <p className="font-display text-sm font-semibold text-[#1D4ED8] dark:text-[#38BDF8]">
                  {cat.name}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {cat.tagline}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Search Category Filter */}
      <div className="mt-8 space-y-4">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {results.length} {results.length === 1 ? 'result' : 'results'}
          {query.trim() ? ` for "${query.trim()}"` : ''}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </p>
      </div>

      {/* Results */}
      <div className="mt-6">
        {loading ? (
          <LoadingState count={6} />
        ) : results.length === 0 ? (
          <EmptyState
            title="No matching Telegram bots found"
            description="No entries matched that query. Try a broader term like 'webhooks', 'pdf', or reset your filters."
            actionLabel="Reset Search"
            onAction={() => {
              setQuery('');
              setSelectedCategory('All');
              setSearchParams({});
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.map((bot) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
