import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  Share2,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Link, useParams } from 'react-router-dom';
import { BotCard, BotEmblem } from '../components/BotCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { useDirectory } from '../context/DirectoryContext';
import { getCategoryByName } from '../data/categories';
import { useDocumentSeo } from '../hooks/useDocumentSeo';
import { getTelegramLaunchUrl, sanitizeExternalUrl } from '../utils/security';

export const BotDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { bots, loading, isFavorite, toggleFavorite, markBotViewed } = useDirectory();

  const [copiedUser, setCopiedUser] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrTarget, setQrTarget] = useState<'telegram' | 'page'>('telegram');
  const qrCanvasWrapperRef = useRef<HTMLDivElement | null>(null);

  const bot = useMemo(() => bots.find((b) => b.slug === slug), [bots, slug]);

  useEffect(() => {
    if (bot?.slug) {
      markBotViewed(bot.slug);
    }
  }, [bot?.slug, markBotViewed]);

  const pageUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/bots/${slug}/` : `/bots/${slug}/`;

  useDocumentSeo({
    title: bot ? `${bot.name} (${bot.telegram_username}) – NP BOT HUB` : 'Bot Details – NP BOT HUB',
    description: bot
      ? bot.description.slice(0, 155)
      : 'Explore verified Telegram bot details, features, and direct Telegram launch links on NP BOT HUB.',
    path: `/bots/${slug}/`,
    ogType: 'article',
    structuredData: bot
      ? {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: bot.name,
          applicationCategory: bot.category,
          operatingSystem: 'Telegram',
          description: bot.description,
          url: pageUrl,
        }
      : undefined,
  });

  const relatedBots = useMemo(() => {
    if (!bot) return [];
    return bots
      .filter((candidate) => candidate.slug !== bot.slug)
      .map((candidate) => {
        let score = 0;
        if (candidate.category === bot.category) score += 3;
        const sharedTags = candidate.tags.filter((t) => bot.tags.includes(t)).length;
        score += sharedTags;
        return { candidate, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.candidate);
  }, [bots, bot]);

  if (loading && !bot) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingState count={3} label="Loading bot profile..." />
      </div>
    );
  }

  if (!bot) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Telegram bot not found"
          description="This bot listing could not be found in the directory. It may have been removed or the URL slug may have changed."
          secondaryAction={
            <Link
              to="/explore/"
              className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
            >
              Browse Bot Directory
            </Link>
          }
        />
      </div>
    );
  }

  const category = getCategoryByName(bot.category);
  const telegramUrl = getTelegramLaunchUrl(bot.telegram_username);
  const safeWebsiteUrl = bot.website_url ? sanitizeExternalUrl(bot.website_url) : '';
  const saved = isFavorite(bot.slug);

  const formattedDate = (() => {
    const parsed = new Date(bot.created_at);
    if (Number.isNaN(parsed.getTime())) return bot.created_at;
    return parsed.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  })();

  const handleCopyUsername = async () => {
    try {
      await navigator.clipboard.writeText(bot.telegram_username);
      setCopiedUser(true);
      window.setTimeout(() => setCopiedUser(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${bot.name} – NP BOT HUB`,
          text: `${bot.name} (${bot.telegram_username}) on NP BOT HUB`,
          url: pageUrl,
        });
        return;
      } catch {
        // Fallback to copy link below
      }
    }
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleDownloadQr = () => {
    const canvas = qrCanvasWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const anchor = document.createElement('a');
    anchor.href = pngUrl;
    anchor.download = `${bot.slug}-qr.png`;
    anchor.click();
  };

  const qrValue = qrTarget === 'telegram' ? telegramUrl : pageUrl;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/explore/" className="inline-flex items-center gap-1 hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Explore</span>
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/category/${category.slug}/`}
          className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]"
        >
          {bot.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#0A192F] dark:text-slate-200 truncate">{bot.name}</span>
      </nav>

      {/* Main Layout */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Main Editorial Spec */}
        <div className="lg:col-span-8 space-y-8">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              <BotEmblem bot={bot} size="lg" />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <Link
                    to={`/category/${category.slug}/`}
                    className="font-semibold text-[#1D4ED8] dark:text-[#38BDF8] hover:underline underline-offset-4"
                  >
                    {bot.category}
                  </Link>
                  <span aria-hidden="true">·</span>
                  <span>Added {formattedDate}</span>
                  {bot.featured && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#0A192F] dark:text-slate-200">Featured Listing</span>
                    </>
                  )}
                </div>

                <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white sm:text-3xl">
                  {bot.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-medium text-slate-700 dark:text-slate-300">
                    {bot.telegram_username}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUsername}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {copiedUser ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Username</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                {bot.description}
              </p>
            </div>

            {/* Main Features */}
            {bot.features.length > 0 && (
              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Main Features
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {bot.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#38BDF8] shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Supported Capabilities & Tags */}
            <div className="mt-8 grid grid-cols-1 gap-6 pt-6 border-t border-slate-100 dark:border-slate-800 sm:grid-cols-2">
              <div>
                <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Supported Capabilities
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {bot.capabilities.length > 0
                    ? bot.capabilities.join(' · ')
                    : 'Direct Telegram Chat · Standard Bot Commands'}
                </p>
              </div>

              <div>
                <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Tags
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                  {bot.tags.length > 0 ? (
                    bot.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/search/?q=${encodeURIComponent(tag)}`}
                        className="font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline underline-offset-4"
                      >
                        #{tag}
                      </Link>
                    ))
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">No tags listed</span>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Action Rail */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4">
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors"
            >
              <span>Open in Telegram</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => toggleFavorite(bot.slug)}
                aria-pressed={saved}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  saved
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8] dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                    : 'border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{saved ? 'Saved' : 'Save Bot'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Share Bot</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
              <span>Generate QR Code</span>
            </button>

            {safeWebsiteUrl && (
              <a
                href={safeWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Official Website</span>
              </a>
            )}

            <dl className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Submitted by</dt>
                <dd className="font-medium text-[#0A192F] dark:text-slate-200 truncate">
                  {bot.submitted_by}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Added date</dt>
                <dd className="font-medium text-[#0A192F] dark:text-slate-200 tabular-nums">
                  {formattedDate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Handle</dt>
                <dd className="font-mono text-[#0A192F] dark:text-slate-200">{bot.telegram_username}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {/* Related Bots */}
      {relatedBots.length > 0 && (
        <section className="mt-14 pt-10 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold tracking-tight text-[#0A192F] dark:text-white">
              Related Bots
            </h2>
            <Link
              to={`/category/${category.slug}/`}
              className="text-xs font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
            >
              More in {bot.category}
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedBots.map((related) => (
              <BotCard key={related.id} bot={related} />
            ))}
          </div>
        </section>
      )}

      {/* QR Code Generator Modal */}
      <Modal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        title={`QR Code for ${bot.name}`}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4 text-center">
          <div
            role="group"
            aria-label="QR Code destination"
            className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1"
          >
            <button
              type="button"
              onClick={() => setQrTarget('telegram')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                qrTarget === 'telegram'
                  ? 'bg-white dark:bg-[#0D1829] text-[#0A192F] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Open in Telegram
            </button>
            <button
              type="button"
              onClick={() => setQrTarget('page')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                qrTarget === 'page'
                  ? 'bg-white dark:bg-[#0D1829] text-[#0A192F] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Listing Page
            </button>
          </div>

          <div
            ref={qrCanvasWrapperRef}
            className="mx-auto inline-flex rounded-xl border border-slate-200 bg-white p-4"
          >
            <QRCodeCanvas
              value={qrValue}
              size={196}
              bgColor="#FFFFFF"
              fgColor="#0A192F"
              level="M"
            />
          </div>

          <p className="break-all font-mono text-xs text-slate-500 dark:text-slate-400">
            {qrValue}
          </p>

          <button
            type="button"
            onClick={handleDownloadQr}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download QR PNG</span>
          </button>
        </div>
      </Modal>
    </div>
  );
};
