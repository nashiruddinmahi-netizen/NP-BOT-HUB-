import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeToggle } from './ThemeToggle';

export const Header: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'text-[#1D4ED8] dark:text-[#38BDF8]'
        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A192F] dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#070E1A]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Official NP BOT HUB Brand */}
        <Link
          to="/"
          aria-label="NP BOT HUB Home"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <BrandLogo size="sm" />
          <span className="font-display text-base font-bold tracking-tight text-[#0A192F] dark:text-white">
            NP BOT HUB
          </span>
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          <NavLink to="/explore/" className={navLinkClass}>
            Explore
          </NavLink>
          <NavLink to="/search/" className={navLinkClass}>
            Search
          </NavLink>
          <NavLink to="/profile/favorites/" className={navLinkClass}>
            Favorites
          </NavLink>
          <NavLink to="/profile/" end className={navLinkClass}>
            Profile
          </NavLink>
          <NavLink to="/about/" className={navLinkClass}>
            About
          </NavLink>
        </nav>

        {/* Zone 3: Single primary action on desktop + mobile drawer button */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/submit/"
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Submit Bot
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070E1A] px-4 py-5"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <Link
              to="/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Home
            </Link>
            <Link
              to="/explore/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Explore Directory
            </Link>
            <Link
              to="/search/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Search Bots
            </Link>
            <Link
              to="/profile/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Profile
            </Link>
            <Link
              to="/profile/favorites/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Favorites
            </Link>
            <Link
              to="/profile/recent/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Recently Viewed
            </Link>
            <Link
              to="/profile/settings/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Profile Settings
            </Link>
            <Link
              to="/about/"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              About NP BOT HUB
            </Link>
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Link
              to="/submit/"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
            >
              Submit Bot
            </Link>
            <ThemeToggle />
            <PWAInstallButton />
          </div>
        </div>
      )}
    </header>
  );
};
