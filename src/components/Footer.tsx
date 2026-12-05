import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeToggle } from './ThemeToggle';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070E1A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandLogo size="md" />
              <span className="font-display text-lg font-bold tracking-tight text-[#0A192F] dark:text-white">
                NP BOT HUB
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Global Telegram bot discovery directory and community marketplace. Explore listed tools,
              save local bookmarks, and publish directly to the shared directory.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <ThemeToggle />
              <PWAInstallButton />
            </div>
          </div>

          {/* Marketplace Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Marketplace
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link to="/explore/" className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]">
                  Explore Directory
                </Link>
              </li>
              <li>
                <Link to="/search/" className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]">
                  Advanced Search
                </Link>
              </li>
              <li>
                <Link to="/submit/" className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]">
                  Submit a Telegram Bot
                </Link>
              </li>
              <li>
                <Link to="/about/" className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]">
                  About &amp; Guidelines
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top Categories
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
              {CATEGORIES.slice(0, 8).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/category/${cat.slug}/`}
                    className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8] truncate block"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* User Account */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Account
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link to="/profile/" className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]">
                  Profile Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/profile/favorites/"
                  className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]"
                >
                  Saved Favorites
                </Link>
              </li>
              <li>
                <Link to="/profile/recent/" className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]">
                  Recently Viewed
                </Link>
              </li>
              <li>
                <Link
                  to="/profile/settings/"
                  className="hover:text-[#1D4ED8] dark:hover:text-[#38BDF8]"
                >
                  Settings &amp; Data
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} NP BOT HUB. Independent Telegram Bot Discovery Marketplace.</p>
          <p>
            Profiles, preferences, and favorites are stored privately in your browser&apos;s LocalStorage.
          </p>
        </div>
      </div>
    </footer>
  );
};
