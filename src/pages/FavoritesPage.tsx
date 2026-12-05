import React, { useMemo, useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BotCard } from '../components/BotCard';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { SelectDropdown, SelectOption } from '../components/SelectDropdown';
import { useDirectory } from '../context/DirectoryContext';
import { useDocumentSeo } from '../hooks/useDocumentSeo';

type FavSort = 'saved' | 'az' | 'category';
const FAVORITES_SORT_OPTIONS: SelectOption<FavSort>[] = [
  { value: 'saved', label: 'Sort: Recently Saved' },
  { value: 'az', label: 'Sort: Name A – Z' },
  { value: 'category', label: 'Sort: Category' },
];

export const FavoritesPage: React.FC = () => {
  const { bots, favorites, clearFavorites } = useDirectory();
  const [sortBy, setSortBy] = useState<FavSort>('saved');
  const [confirmClear, setConfirmClear] = useState(false);

  useDocumentSeo({
    title: 'Saved Favorite Bots – NP BOT HUB',
    description: 'View, sort, and manage your browser-saved favorite Telegram bots on NP BOT HUB.',
    path: '/profile/favorites/',
  });

  const savedBots = useMemo(() => {
    const resolved = favorites
      .map((entry) => {
        const bot = bots.find((b) => b.slug === entry.slug);
        return bot ? { bot, savedAt: entry.savedAt } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (sortBy === 'az') {
      return [...resolved].sort((a, b) => a.bot.name.localeCompare(b.bot.name));
    }
    if (sortBy === 'category') {
      return [...resolved].sort((a, b) => a.bot.category.localeCompare(b.bot.category));
    }
    return resolved;
  }, [bots, favorites, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/profile/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D4ED8] dark:text-slate-400 dark:hover:text-[#38BDF8]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Profile</span>
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A192F] dark:text-white">
            Saved Favorites
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Stored locally in this browser ({savedBots.length} saved).
          </p>
        </div>

        {savedBots.length > 0 && (
          <div className="flex items-center gap-2.5">
            <SelectDropdown
              ariaLabel="Sort favorites"
              size="sm"
              align="right"
              value={sortBy}
              onChange={setSortBy}
              options={FAVORITES_SORT_OPTIONS}
              className="min-w-[185px]"
            />

            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      <div className="mt-8">
        {savedBots.length === 0 ? (
          <EmptyState
            title="Your favorites list is empty"
            description="Click the bookmark button on any bot card or bot detail page to save it here in your browser."
            secondaryAction={
              <Link
                to="/explore/"
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
              >
                Explore Directory
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {savedBots.map(({ bot }) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all saved favorites?"
        maxWidthClass="max-w-sm"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will remove all bookmarked bots from this browser&apos;s LocalStorage.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmClear(false)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              clearFavorites();
              setConfirmClear(false);
            }}
            className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
          >
            Clear Favorites
          </button>
        </div>
      </Modal>
    </div>
  );
};
