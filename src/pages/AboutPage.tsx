import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useDocumentSeo } from '../hooks/useDocumentSeo';

export const AboutPage: React.FC = () => {
  useDocumentSeo({
    title: 'About NP BOT HUB – Mission, Architecture & Guidelines',
    description:
      'Learn how NP BOT HUB works, how Telegram bots are discovered and published, and our community submission guidelines.',
    path: '/about/',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <header className="pb-8 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <BrandLogo size="md" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] dark:text-[#38BDF8]">
            About the Marketplace
          </span>
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0A192F] dark:text-white sm:text-4xl text-balance">
          A transparent, community-powered index for Telegram bots.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          NP BOT HUB helps Telegram users, developers, automation builders, and digital teams find
          trustworthy bots without wading through spam links or fabricated popularity scores.
        </p>
      </header>

      {/* Editorial Sections */}
      <div className="space-y-10 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
            01. Our Mission
          </h2>
          <p>
            Telegram hosts thousands of single-purpose bots for AI summarization, webhook routing,
            developer diagnostics, and team coordination—yet discovering reliable bots remains fragmented.
            NP BOT HUB organizes bots into 12 structured categories with clear descriptions, feature lists,
            shareable QR codes, and direct <code className="font-mono">t.me</code> launch links.
          </p>
          <p>
            We never invent star ratings, user counts, or download telemetry. Every listing is evaluated by
            its stated capabilities, verified handle format, and clear documentation.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
            02. How Discovery &amp; Storage Work
          </h2>
          <p>
            NP BOT HUB pairs a fast web frontend with a shared Google Sheets and Google Apps Script Web App
            database for public Telegram bot listings, while storing your personal profile, favorites,
            browsing history, and preferences privately in your browser&apos;s LocalStorage (with full JSON
            backup export and import support).
          </p>
          <p>
            Note on SEO &amp; Dynamic Submissions: Because the shared bot catalog is fetched dynamically
            from the directory service, newly submitted bots are immediately reachable via client routing
            (<code className="font-mono">/bots/your-bot/</code>). Static pre-rendered HTML files and XML
            sitemaps can be regenerated during your build/deployment pipeline using{' '}
            <code className="font-mono">scripts/generate-seo.mjs</code>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
            03. Community Submission Guidelines
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Provide a real, active Telegram bot username ending in <code className="font-mono">bot</code>.</li>
            <li>Write an honest, concrete description of what the bot actually does.</li>
            <li>List real features and choose the most accurate primary category.</li>
            <li>Do not submit duplicate usernames, deceptive clones, phishing bots, or spam relays.</li>
            <li>Valid submissions are published directly to the shared directory.</li>
          </ul>
        </section>
      </div>

      {/* CTA */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
            Ready to explore or contribute?
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Browse all 12 categories or publish a Telegram bot directly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/explore/"
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Explore Directory
          </Link>
          <Link
            to="/submit/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            <span>Submit a Bot</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};
