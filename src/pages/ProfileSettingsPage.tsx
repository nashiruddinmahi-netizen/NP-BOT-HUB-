import React, { useRef, useState } from 'react';
import { ArrowLeft, Clock, Download, Upload, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProfileForm } from '../components/ProfileForm';
import { SelectDropdown, SelectOption } from '../components/SelectDropdown';
import { ThemeToggle } from '../components/ThemeToggle';
import { useDirectory } from '../context/DirectoryContext';
import { useDocumentSeo } from '../hooks/useDocumentSeo';
import { clearRecentlyViewed } from '../services/localStorageService';
import { DefaultExploreSort } from '../types/bot';

const SORT_PREF_OPTIONS: SelectOption<DefaultExploreSort>[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'featured', label: 'Featured & Trending' },
  { value: 'az', label: 'Alphabetical (A – Z)' },
  { value: 'za', label: 'Alphabetical (Z – A)' },
];

export const ProfileSettingsPage: React.FC = () => {
  const {
    profile,
    preferences,
    updatePreferences,
    exportBackup,
    importBackup,
    theme,
    setTheme,
  } = useDirectory();

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [setupExpanded, setSetupExpanded] = useState(false);
  const [profileStatus, setProfileStatus] = useState('');
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [historyStatus, setHistoryStatus] = useState('');

  useDocumentSeo({
    title: 'Profile Settings & Backup – NP BOT HUB',
    description:
      'Edit your browser-local NP BOT HUB profile, customize preferences and Light/Dark theme, and export or import JSON backups.',
    path: '/profile/settings/',
  });

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setBackupFeedback({ type: 'error', text: 'Backup file is too large (max 2 MB).' });
      return;
    }

    try {
      const text = await file.text();
      const result = importBackup(text);
      setBackupFeedback({
        type: result.ok ? 'success' : 'error',
        text: result.message,
      });
      if (result.ok) {
        setSetupExpanded(false);
      }
    } catch {
      setBackupFeedback({ type: 'error', text: 'Unable to read the selected backup file.' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Link
          to="/profile/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D4ED8] dark:text-slate-400 dark:hover:text-[#38BDF8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Profile</span>
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0A192F] dark:text-white">
          Profile Settings &amp; Backup
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Manage your browser-local profile, directory preferences, theme, and JSON backups.
        </p>
      </div>

      {/* Local Profile Details */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0A192F] dark:text-white">
              Local Profile Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Stored locally in this browser&apos;s LocalStorage and loaded automatically on future visits.
            </p>
          </div>
          {profile && (
            <span className="font-mono text-xs text-[#1D4ED8] dark:text-[#38BDF8]">
              {profile.username}
            </span>
          )}
        </div>

        {profile ? (
          <>
            <ProfileForm
              mode="edit"
              initialProfile={profile}
              submitLabel="Save Profile Changes"
              onSuccess={() => {
                setProfileStatus('Profile changes saved to browser LocalStorage.');
                window.setTimeout(() => setProfileStatus(''), 3500);
              }}
            />
            {profileStatus && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {profileStatus}
              </p>
            )}
          </>
        ) : setupExpanded ? (
          <ProfileForm
            mode="setup"
            onCancel={() => setSetupExpanded(false)}
            onSuccess={() => {
              setSetupExpanded(false);
              setProfileStatus('Local profile created and saved in your browser.');
            }}
          />
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] p-6 text-center space-y-3">
            <p className="text-sm font-medium text-[#0A192F] dark:text-white">
              No local profile created yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Create your local profile to personalize your display name, handle, bio, and avatar in this
              browser, or import an existing backup below.
            </p>
            <button
              type="button"
              onClick={() => setSetupExpanded(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Set Up Profile</span>
            </button>
          </div>
        )}
      </section>

      {/* Appearance & Theme */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0A192F] dark:text-white">
              Appearance &amp; Theme
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Choose between Light Mode and Dark Mode across all pages.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`rounded-xl border p-4 text-left text-xs font-medium cursor-pointer transition-colors ${
              theme === 'light'
                ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#0A192F] dark:text-white'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <p className="font-display text-sm font-semibold">Light Mode</p>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Crisp white &amp; soft gray surfaces</p>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`rounded-xl border p-4 text-left text-xs font-medium cursor-pointer transition-colors ${
              theme === 'dark'
                ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#0A192F] dark:text-white'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <p className="font-display text-sm font-semibold">Dark Mode</p>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Deep navy obsidian surfaces</p>
          </button>
        </div>
      </section>

      {/* User Preferences */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0A192F] dark:text-white">
            Directory Preferences
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Saved automatically in LocalStorage and applied whenever you browse the bot directory.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              Default Explore Sort
            </p>
            <SelectDropdown
              ariaLabel="Default Explore Sort"
              size="md"
              value={preferences.defaultSort}
              onChange={(value) => updatePreferences({ defaultSort: value })}
              options={SORT_PREF_OPTIONS}
              className="w-full"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              Default Explore Layout
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updatePreferences({ defaultViewMode: 'grid' })}
                className={`h-10 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  preferences.defaultViewMode === 'grid'
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8] dark:border-[#38BDF8] dark:text-[#38BDF8]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                Grid Cards
              </button>
              <button
                type="button"
                onClick={() => updatePreferences({ defaultViewMode: 'list' })}
                className={`h-10 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  preferences.defaultViewMode === 'list'
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8] dark:border-[#38BDF8] dark:text-[#38BDF8]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                List Rows
              </button>
            </div>
          </div>
        </div>

        <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#070E1A] p-4 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-[#0A192F] dark:text-white">
              Record Recently Viewed History
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Automatically remember the last 24 bot pages you inspected in this browser.
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences.recordRecentHistory}
            onChange={(e) => updatePreferences({ recordRecentHistory: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#1D4ED8] rounded cursor-pointer"
          />
        </label>
      </section>

      {/* Export & Import Backup */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0A192F] dark:text-white">
            Export &amp; Import Backup
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Download a JSON backup of your local profile, saved favorites, preferences, theme, and browsing
            history—or restore a backup file on another browser or device.
          </p>
        </div>

        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void handleImportFile(e)}
          className="hidden"
        />

        {backupFeedback && (
          <p
            role={backupFeedback.type === 'error' ? 'alert' : 'status'}
            className={`text-xs font-medium ${
              backupFeedback.type === 'error'
                ? 'text-red-600 dark:text-red-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {backupFeedback.text}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              exportBackup();
              setBackupFeedback({
                type: 'success',
                text: 'Backup JSON file exported.',
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Backup (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
            <span>Import Backup (.json)</span>
          </button>
        </div>
      </section>

      {/* Browsing History Controls (No Profile Deletion) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#0A192F] dark:text-white">
          Browsing History
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Your local profile remains preserved in this browser with no account deletion option. You can
          optionally clear your recently viewed bot history below without affecting your profile or saved
          favorites.
        </p>

        {historyStatus && (
          <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#38BDF8]">{historyStatus}</p>
        )}

        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              clearRecentlyViewed();
              setHistoryStatus('Recently viewed history cleared from this browser.');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Recent History</span>
          </button>
        </div>
      </section>
    </div>
  );
};
