import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { SearchBar } from '../components/SearchBar';
import { useDocumentSeo } from '../hooks/useDocumentSeo';

export const NotFoundPage: React.FC = () => {
  useDocumentSeo({
    title: 'Page Not Found (404) – NP BOT HUB',
    description: 'The requested page could not be found on NP BOT HUB.',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="mx-auto inline-flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] px-4 py-2">
        <BrandLogo size="sm" />
        <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
          HTTP 404
        </span>
      </div>

      <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-[#0A192F] dark:text-white sm:text-5xl">
        Page not found
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
        The route you requested does not exist or may have moved. Return to the homepage or search
        the Telegram bot directory below.
      </p>

      <div className="mx-auto mt-8 max-w-xl text-left">
        <SearchBar navigateToSearch placeholder="Search bots by name or @username..." />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return Home</span>
        </Link>
        <Link
          to="/explore/"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-5 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Compass className="h-4 w-4 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
          <span>Explore Directory</span>
        </Link>
      </div>
    </div>
  );
};
