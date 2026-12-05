import React, { useMemo } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BotCard } from '../components/BotCard';
import { EmptyState } from '../components/EmptyState';
import { useDirectory } from '../context/DirectoryContext';
import { useDocumentSeo } from '../hooks/useDocumentSeo';
import { clearRecentlyViewed } from '../services/localStorageService';

export const RecentHistoryPage: React.FC = () => {
  const { bots, recentHistory } = useDirectory();

  useDocumentSeo({
    title: 'Recently Viewed Bots – NP BOT HUB',
    description: 'Review your recently inspected Telegram bots stored locally in your browser.',
    path: '/profile/recent/',
  });

  const entries = useMemo(() => {
    return recentHistory
      .map((item) => {
        const bot = bots.find((b) => b.slug === item.slug);
        return bot ? { bot, viewedAt: item.viewedAt } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [bots, recentHistory]);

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
            Recently Viewed
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Deduplicated browsing history stored locally (up to 24 recent bots).
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => clearRecentlyViewed()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer self-start"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      <div className="mt-8">
        {entries.length === 0 ? (
          <EmptyState
            title="No recently viewed bots"
            description="When you open individual bot detail pages, they are recorded here without duplicates."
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
            {entries.map(({ bot }) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
