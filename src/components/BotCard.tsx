import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDirectory } from '../context/DirectoryContext';
import { getCategoryByName } from '../data/categories';
import { BotRecord } from '../types/bot';
import { getTelegramLaunchUrl } from '../utils/security';

interface BotEmblemProps {
  bot: BotRecord;
  size?: 'sm' | 'md' | 'lg';
}

const EMBLEM_SIZES = {
  sm: 'h-12 w-12',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
};

export const BotEmblem: React.FC<BotEmblemProps> = ({ bot, size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const category = getCategoryByName(bot.category);
  const initials = bot.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  if (bot.image_url && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0 ${EMBLEM_SIZES[size]}`}
      >
        <img
          src={bot.image_url}
          alt={`${bot.name} emblem`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-[#0A192F] to-[#1E3A8A] text-white shrink-0 ${EMBLEM_SIZES[size]}`}
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-20"
        viewBox="0 0 64 64"
        fill="none"
      >
        <path d="M0 16H64M0 32H64M0 48H64M16 0V64M32 0V64M48 0V64" stroke="#38BDF8" strokeWidth="0.75" />
        <circle cx="48" cy="16" r="8" fill={category.accentHex} />
      </svg>
      <span className="relative font-display text-sm font-bold tracking-tight text-white">
        {initials || 'NB'}
      </span>
    </div>
  );
};

interface BotCardProps {
  bot: BotRecord;
  variant?: 'grid' | 'list';
}

export const BotCard: React.FC<BotCardProps> = ({ bot, variant = 'grid' }) => {
  const { isFavorite, toggleFavorite } = useDirectory();
  const [copied, setCopied] = useState(false);
  const saved = isFavorite(bot.slug);
  const category = getCategoryByName(bot.category);
  const launchUrl = getTelegramLaunchUrl(bot.telegram_username);

  const handleCopyUsername = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(bot.telegram_username);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(bot.slug);
  };

  if (variant === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5 transition-all duration-200 hover:border-[#1D4ED8]/40 dark:hover:border-[#38BDF8]/40 hover:shadow-sm">
        <div className="flex items-start gap-4 min-w-0">
          <Link to={`/bots/${bot.slug}/`} className="shrink-0">
            <BotEmblem bot={bot} size="md" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <Link
                to={`/category/${category.slug}/`}
                className="font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline underline-offset-4"
              >
                {bot.category}
              </Link>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{bot.telegram_username}</span>
              {bot.featured && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#0A192F] dark:text-slate-200">Featured</span>
                </>
              )}
            </div>

            <h3 className="mt-1 font-display text-base font-semibold tracking-tight text-[#0A192F] dark:text-slate-100">
              <Link
                to={`/bots/${bot.slug}/`}
                className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8] transition-colors"
              >
                {bot.name}
              </Link>
            </h3>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {bot.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
          <button
            type="button"
            onClick={handleCopyUsername}
            aria-label={`Copy ${bot.telegram_username}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${bot.name} from favorites` : `Save ${bot.name} to favorites`}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              saved
                ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8] dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          <a
            href={launchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
          >
            <span>Open</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8]/40 dark:hover:border-[#38BDF8]/40 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <Link to={`/bots/${bot.slug}/`} className="shrink-0">
            <BotEmblem bot={bot} size="md" />
          </Link>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${bot.name} from favorites` : `Save ${bot.name} to favorites`}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
              saved
                ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8] dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          <Link
            to={`/category/${category.slug}/`}
            className="font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline underline-offset-4"
          >
            {bot.category}
          </Link>
          {bot.featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#0A192F] dark:text-slate-200">Featured</span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-base font-semibold tracking-tight text-[#0A192F] dark:text-slate-100">
          <Link
            to={`/bots/${bot.slug}/`}
            className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8] transition-colors"
          >
            {bot.name}
          </Link>
        </h3>

        <div className="mt-1 flex items-center gap-1.5">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate">
            {bot.telegram_username}
          </span>
          <button
            type="button"
            onClick={handleCopyUsername}
            aria-label={`Copy ${bot.telegram_username}`}
            className="inline-flex h-6 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-slate-500 hover:text-[#1D4ED8] dark:text-slate-400 dark:hover:text-[#38BDF8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {bot.description}
        </p>

        {bot.tags.length > 0 && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 truncate">
            {bot.tags.slice(0, 3).map((t) => `#${t}`).join(' · ')}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Link
          to={`/bots/${bot.slug}/`}
          className="text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#38BDF8] transition-colors whitespace-nowrap"
        >
          View Details
        </Link>

        <a
          href={launchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A192F] dark:bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] dark:hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
        >
          <span>Open in Telegram</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
};
