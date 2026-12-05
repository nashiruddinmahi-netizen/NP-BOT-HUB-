import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, RefreshCw, Shuffle } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BotCard } from '../components/BotCard';
import { CategoryFilter } from '../components/CategoryFilter';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { SelectDropdown, SelectOption } from '../components/SelectDropdown';
import { ThemeToggle } from '../components/ThemeToggle';
import { useDirectory } from '../context/DirectoryContext';
import { CATEGORIES } from '../data/categories';
import { useDocumentSeo } from '../hooks/useDocumentSeo';
import { BotCategoryName } from '../types/bot';

type SortOption = 'newest' | 'az' | 'za' | 'featured';
const PAGE_SIZE = 9;
const EXPLORE_SORT_OPTIONS: SelectOption<SortOption>[] = [
  { value: 'newest', label: 'Sort: Newest First' },
  { value: 'featured', label: 'Sort: Featured & Trending' },
  { value: 'az', label: 'Sort: A – Z' },
  { value: 'za', label: 'Sort: Z – A' },
];

export const ExplorePage: React.FC = () => {
  const { bots, loading, error, sourceMode, sheetsError, refreshDirectory, preferences } = useDirectory();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialFeatured = searchParams.get('featured') === 'true';
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<BotCategoryName | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>(() => preferences.defaultSort);
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(initialFeatured);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => preferences.defaultViewMode);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useDocumentSeo({
    title: 'Explore Telegram Bot Directory – NP BOT HUB',
    description:
      'Browse the complete NP BOT HUB Telegram bot directory with category filters, A-Z sorting, grid/list views, and instant search.',
    path: '/explore/',
  });

  const categoryCounts = useMemo(() => {
    const map: Partial<Record<BotCategoryName | 'All', number>> = { All: bots.length };
    for (const cat of CATEGORIES) {
      map[cat.name] = 0;
    }
    for (const bot of bots) {
      map[bot.category] = (map[bot.category] || 0) + 1;
    }
    return map;
  }, [bots]);

  const filteredBots = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = bots.filter((bot) => {
      if (featuredOnly && !bot.featured && bot.status !== 'featured') return false;
      if (selectedCategory !== 'All' && bot.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        bot.name.toLowerCase().includes(q) ||
        bot.telegram_username.toLowerCase().includes(q) ||
        bot.description.toLowerCase().includes(q) ||
        bot.category.toLowerCase().includes(q) ||
        bot.tags.some((t) => t.toLowerCase().includes(q)) ||
        bot.features.some((f) => f.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'az') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'za') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === 'featured') {
      sorted.sort((a, b) => {
        const aScore = (a.featured ? 2 : 0) + (a.trending ? 1 : 0);
        const bScore = (b.featured ? 2 : 0) + (b.trending ? 1 : 0);
        if (bScore !== aScore) return bScore - aScore;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    } else {
      sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return sorted;
  }, [bots, query, selectedCategory, sortBy, featuredOnly]);

  const totalPages = Math.max(1, Math.ceil(filteredBots.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBots = filteredBots.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleClearFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setFeaturedOnly(false);
    setSortBy('newest');
    setCurrentPage(1);
    setSearchParams({});
  };

  const handleRandomBot = () => {
    const pool = filteredBots.length > 0 ? filteredBots : bots;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    navigate(`/bots/${pick.slug}/`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A192F] dark:text-white">
            Explore Bot Directory
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Search, filter, and sort verified Telegram bots across {CATEGORIES.length} specialized categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRandomBot}
            disabled={bots.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-3 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
            <span>Random Bot</span>
          </button>

          <button
            type="button"
            onClick={() => void refreshDirectory()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-3 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <ThemeToggle showLabel={false} />
        </div>
      </div>

      {/* Filter & Search Workspace Bar */}
      <div className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <SearchBar
              value={query}
              onChange={(val) => {
                setQuery(val);
                setCurrentPage(1);
              }}
              onSubmitSearch={(val) => {
                setQuery(val);
                setCurrentPage(1);
              }}
              placeholder="Filter by bot name, @username, feature, or tag..."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 lg:col-span-6 lg:justify-end">
            {/* Featured Toggle */}
            <button
              type="button"
              aria-pressed={featuredOnly}
              onClick={() => {
                setFeaturedOnly((prev) => !prev);
                setCurrentPage(1);
              }}
              className={`inline-flex h-11 items-center rounded-lg border px-3.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                featuredOnly
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              Featured Only
            </button>

            {/* Sort Select */}
            <label className="sr-only" htmlFor="explore-sort-select">
              Sort bots
            </label>
            <SelectDropdown
              id="explore-sort-select"
              ariaLabel="Sort bots"
              size="toolbar"
              align="right"
              value={sortBy}
              onChange={(val) => {
                setSortBy(val);
                setCurrentPage(1);
              }}
              options={EXPLORE_SORT_OPTIONS}
              className="min-w-[205px]"
            />

            {/* Grid / List Toggle */}
            <div
              role="group"
              aria-label="View layout"
              className="inline-flex h-11 items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] p-1"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#0A192F] text-white dark:bg-[#2563EB]'
                    : 'text-slate-500 hover:text-[#0A192F] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'list'}
                aria-label="List view"
                onClick={() => setViewMode('list')}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#0A192F] text-white dark:bg-[#2563EB]'
                    : 'text-slate-500 hover:text-[#0A192F] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setCurrentPage(1);
          }}
          counts={categoryCounts}
        />

        {/* Active Result Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-[#0A192F] dark:text-slate-200">{filteredBots.length}</span>{' '}
            {filteredBots.length === 1 ? 'bot' : 'bots'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            {featuredOnly ? ' (Featured)' : ''}
          </p>
          {(query || selectedCategory !== 'All' || featuredOnly) && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Directory Output */}
      <div className="mt-6 space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {loading ? (
          <LoadingState count={6} />
        ) : bots.length === 0 ? (
          <EmptyState
            title={
              sourceMode === 'unconfigured'
                ? 'Google Sheets directory not connected'
                : sourceMode === 'unavailable'
                  ? 'Directory temporarily unavailable'
                  : 'No bots in the directory yet'
            }
            description={
              sourceMode === 'unconfigured'
                ? 'Configure your Google Apps Script Web App URL to load real Telegram bot listings from your Google Sheet.'
                : sourceMode === 'unavailable'
                  ? sheetsError || 'Unable to retrieve bots from Google Sheets. Please check your connection and try again.'
                  : 'The connected Google Sheets database currently has no published bots. Submit a bot to add the first listing.'
            }
            actionLabel="Refresh Directory"
            onAction={() => void refreshDirectory()}
            secondaryAction={
              <Link
                to="/submit/"
                className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Submit a Bot
              </Link>
            }
          />
        ) : paginatedBots.length === 0 ? (
          <EmptyState
            title="No bots match your active filters"
            description="Try removing a search keyword, switching categories, or resetting the featured filter."
            actionLabel="Clear Filters"
            onAction={handleClearFilters}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} variant="grid" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {paginatedBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} variant="list" />
            ))}
          </div>
        )}

        {!loading && filteredBots.length > 0 && (
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>
    </div>
  );
};
