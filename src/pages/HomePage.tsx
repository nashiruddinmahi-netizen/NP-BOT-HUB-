import React, { useMemo, useState } from 'react';
import { ArrowRight, Compass, Shuffle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BotCard } from '../components/BotCard';
import { BrandLogo } from '../components/BrandLogo';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { SearchBar } from '../components/SearchBar';
import { useDirectory } from '../context/DirectoryContext';
import { CATEGORIES } from '../data/categories';
import { useDocumentSeo } from '../hooks/useDocumentSeo';

type DiscoveryTab = 'trending' | 'new' | 'recent';

export const HomePage: React.FC = () => {
  const { bots, loading, sourceMode } = useDirectory();
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('trending');
  const navigate = useNavigate();

  useDocumentSeo({
    title: 'NP BOT HUB – Global Telegram Bot Discovery & Marketplace',
    description:
      'Discover, explore, save, share, and submit useful Telegram bots across AI, automation, productivity, business, and developer tools on NP BOT HUB.',
    path: '/',
  });

  const featuredBots = useMemo(
    () => bots.filter((b) => b.featured || b.status === 'featured').slice(0, 3),
    [bots]
  );

  const newestBots = useMemo(
    () =>
      [...bots]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 6),
    [bots]
  );

  const trendingBots = useMemo(() => {
    const flagged = bots.filter((b) => b.trending || b.featured);
    return (flagged.length > 0 ? flagged : newestBots).slice(0, 6);
  }, [bots, newestBots]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const bot of bots) {
      map[bot.category] = (map[bot.category] || 0) + 1;
    }
    return map;
  }, [bots]);

  const handleRandomBot = () => {
    if (bots.length === 0) return;
    const pick = bots[Math.floor(Math.random() * bots.length)];
    navigate(`/bots/${pick.slug}/`);
  };

  const tabBots = activeTab === 'trending' ? trendingBots : newestBots;

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#070E1A]">
      {/* Hero Section */}
      <section className="relative border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#091220] bg-architectural-grid">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Copy & Search */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="flex items-center gap-3">
                <BrandLogo size="sm" />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Global Telegram Bot Directory · {CATEGORIES.length} Categories
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-[#0A192F] dark:text-white sm:text-5xl text-balance leading-[1.12]">
                Discover trusted Telegram bots built for real workflows.
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Explore, bookmark, and share Telegram bots across AI assistants, webhook automation,
                developer utilities, and productivity tools—or publish your own bot directly to the
                community directory.
              </p>

              <div className="mt-7 max-w-2xl">
                <SearchBar navigateToSearch showSuggestions size="lg" />
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/explore/"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Explore Directory</span>
                </Link>

                <button
                  type="button"
                  onClick={handleRandomBot}
                  disabled={bots.length === 0}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-4 py-3 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  <Shuffle className="h-4 w-4 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
                  <span>Random Bot</span>
                </button>
              </div>
            </div>

            {/* Right Architectural Visual */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0D1829]">
                <img
                  src="/src/assets/images/hero_marketplace_visual_1796436252302.jpg"
                  alt="Architectural modular showcase representing Telegram bot workflows"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A192F]/90 via-[#0A192F]/55 to-transparent p-5 text-white">
                  <p className="text-xs font-medium text-[#38BDF8]">Direct Telegram Launch</p>
                  <p className="mt-1 font-display text-sm font-semibold">
                    Every listing includes verified @username copy, QR code sharing, and instant t.me launch.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Bots Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white">
              Featured Bots
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Editorial highlights selected for clarity, reliability, and practical utility.
            </p>
          </div>
          <Link
            to="/explore/?featured=true"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline underline-offset-4 whitespace-nowrap"
          >
            <span>View all featured</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7">
          {loading ? (
            <LoadingState count={3} />
          ) : featuredBots.length === 0 ? (
            <EmptyState
              title={
                sourceMode === 'unconfigured'
                  ? 'Directory waiting for Google Sheets connection'
                  : sourceMode === 'unavailable'
                    ? 'Unable to load directory right now'
                    : 'No featured bots listed yet'
              }
              description={
                sourceMode === 'unconfigured'
                  ? 'Connect your Google Apps Script Web App endpoint to display live Telegram bots from your shared spreadsheet.'
                  : sourceMode === 'unavailable'
                    ? 'The connected Google Sheets service could not be reached. Please try refreshing in a moment.'
                    : 'Featured Telegram bots published in your connected Google Sheets directory will appear here.'
              }
              secondaryAction={
                <Link
                  to="/submit/"
                  className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
                >
                  Submit a Bot
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredBots.map((bot) => (
                <BotCard key={bot.id} bot={bot} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Categories Section */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#091220]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white">
                Popular Categories
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Browse dedicated collections organized by functional workflow.
              </p>
            </div>
            <Link
              to="/explore/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline underline-offset-4 whitespace-nowrap"
            >
              <span>Browse full directory</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => {
              const count = categoryCounts[category.name] || 0;
              return (
                <Link
                  key={category.slug}
                  to={`/category/${category.slug}/`}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0D1829] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8]/40 dark:hover:border-[#38BDF8]/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-[#0A192F] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-[#38BDF8] transition-colors">
                        {category.name}
                      </h3>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {count}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {category.tagline}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trending, New Arrivals & Recently Added Bots */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white">
              Community Discovery Stream
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Switch between trending highlights, new arrivals, and recently added directory entries.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Discovery streams"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'trending'}
              onClick={() => setActiveTab('trending')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'trending'
                  ? 'bg-white dark:bg-[#0D1829] text-[#0A192F] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0A192F] dark:hover:text-white'
              }`}
            >
              Trending Bots
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'new'}
              onClick={() => setActiveTab('new')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'new'
                  ? 'bg-white dark:bg-[#0D1829] text-[#0A192F] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0A192F] dark:hover:text-white'
              }`}
            >
              New Arrivals
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recent'}
              onClick={() => setActiveTab('recent')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'recent'
                  ? 'bg-white dark:bg-[#0D1829] text-[#0A192F] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0A192F] dark:hover:text-white'
              }`}
            >
              Recently Added
            </button>
          </div>
        </div>

        <div className="mt-7">
          {loading ? (
            <LoadingState count={6} />
          ) : tabBots.length === 0 ? (
            <EmptyState
              title="No Telegram bots published yet"
              description={
                sourceMode === 'live-sheets'
                  ? 'The connected Google Sheets directory currently has no published entries. Submit the first bot to publish it automatically.'
                  : 'Connect your Google Apps Script endpoint in Submit Bot to load live community listings.'
              }
              secondaryAction={
                <Link
                  to="/submit/"
                  className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
                >
                  Submit a Bot
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tabBots.map((bot) => (
                <BotCard key={bot.id} bot={bot} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Community Submission CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#0A192F] px-6 py-10 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              Open Community Marketplace
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl text-balance">
              Built a helpful Telegram bot? Publish it to NP BOT HUB.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Valid submissions with verified Telegram bot usernames are published directly to the
              directory with dedicated landing pages, copyable handles, and shareable QR codes.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-0 shrink-0">
            <Link
              to="/submit/"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
            >
              <span>Submit a Bot</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/about/"
              className="inline-flex items-center rounded-lg border border-slate-700 px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Submission Guidelines
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
