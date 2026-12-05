import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Clock,
  Download,
  Mail,
  Pencil,
  PlusCircle,
  Settings,
  Upload,
  UserPlus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BotCard } from '../components/BotCard';
import { BrandLogo } from '../components/BrandLogo';
import { EmptyState } from '../components/EmptyState';
import { ProfileForm } from '../components/ProfileForm';
import { UserAvatar } from '../components/UserAvatar';
import { useDirectory } from '../context/DirectoryContext';
import { useDocumentSeo } from '../hooks/useDocumentSeo';
import { getUserSubmittedSlugs } from '../services/localStorageService';

export const ProfilePage: React.FC = () => {
  const {
    bots,
    profile,
    favorites,
    recentHistory,
    exportBackup,
    importBackup,
  } = useDirectory();

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useDocumentSeo({
    title: profile
      ? `${profile.displayName} – Local Profile – NP BOT HUB`
      : 'Local Profile Setup – NP BOT HUB',
    description:
      'Manage your browser-local NP BOT HUB profile, saved favorites, browsing history, preferences, and JSON backups.',
    path: '/profile/',
  });

  const submittedSlugs = getUserSubmittedSlugs();
  const submittedBots = useMemo(
    () => bots.filter((b) => submittedSlugs.includes(b.slug)),
    [bots, submittedSlugs]
  );

  const favoriteBots = useMemo(
    () =>
      favorites
        .map((f) => bots.find((b) => b.slug === f.slug))
        .filter((b): b is NonNullable<typeof b> => Boolean(b))
        .slice(0, 3),
    [favorites, bots]
  );

  const recentBots = useMemo(
    () =>
      recentHistory
        .map((r) => bots.find((b) => b.slug === r.slug))
        .filter((b): b is NonNullable<typeof b> => Boolean(b))
        .slice(0, 3),
    [recentHistory, bots]
  );

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Backup file is too large (max 2 MB).' });
      return;
    }

    try {
      const rawText = await file.text();
      const result = importBackup(rawText);
      if (!result.ok) {
        setFeedback({ type: 'error', text: result.message });
        return;
      }
      setIsSettingUp(false);
      setIsEditing(false);
      setFeedback({ type: 'success', text: result.message });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to read the selected backup file.' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => void handleImportFile(e)}
        className="hidden"
      />

      {/* Profile Header / Local Setup Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 sm:p-8">
        {profile ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4">
                <UserAvatar
                  displayName={profile.displayName}
                  avatarUrl={profile.avatarUrl}
                  avatarPresetId={profile.avatarPresetId}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <BrandLogo size="sm" />
                    <span className="font-medium text-[#1D4ED8] dark:text-[#38BDF8]">
                      Local Browser Profile
                    </span>
                  </div>
                  <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white">
                    {profile.displayName}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-xs text-[#1D4ED8] dark:text-[#38BDF8]">
                      {profile.username}
                    </span>
                    {profile.email && (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Mail className="h-3 w-3" aria-hidden="true" />
                        <span>{profile.email}</span>
                      </span>
                    )}
                  </div>
                  {profile.bio && (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-xl">
                      {profile.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setIsEditing((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    exportBackup();
                    setFeedback({
                      type: 'success',
                      text: 'Profile backup JSON downloaded to your device.',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
                  <span>Export Backup</span>
                </button>

                <Link
                  to="/profile/settings/"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Settings</span>
                </Link>
              </div>
            </div>

            <p className="mt-5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
              Your profile, favorites, and preferences are saved automatically in this browser&apos;s
              LocalStorage and load automatically whenever you return.
            </p>
          </>
        ) : isSettingUp ? (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <BrandLogo size="sm" />
                  <span className="font-medium text-[#1D4ED8] dark:text-[#38BDF8]">
                    Browser Profile Setup
                  </span>
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white">
                  Create your local profile
                </h1>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Saved directly to this browser&apos;s LocalStorage—no login or external account required.
                </p>
              </div>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start"
              >
                <Upload className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
                <span>Import Backup</span>
              </button>
            </div>

            <ProfileForm
              mode="setup"
              onCancel={() => setIsSettingUp(false)}
              onSuccess={() => {
                setIsSettingUp(false);
                setFeedback({
                  type: 'success',
                  text: 'Local profile created and saved in your browser.',
                });
              }}
            />
          </div>
        ) : (
          <div className="py-4 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-[#1D4ED8] dark:text-[#38BDF8]">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white">
                No local profile in this browser yet
              </h1>
              <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Create your personal NP BOT HUB profile in browser LocalStorage or restore an exported JSON
                backup. Once saved, it loads automatically every time you return.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setIsSettingUp(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Set Up Profile</span>
              </button>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
                <span>Import Backup (.json)</span>
              </button>

              <Link
                to="/profile/settings/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Settings</span>
              </Link>
            </div>
          </div>
        )}

        {feedback && (
          <p
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`mt-4 text-xs font-medium ${
              feedback.type === 'error'
                ? 'text-red-600 dark:text-red-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {feedback.text}
          </p>
        )}

        {/* Inline Edit Profile Form */}
        {profile && isEditing && (
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <ProfileForm
              mode="edit"
              initialProfile={profile}
              onCancel={() => setIsEditing(false)}
              onSuccess={() => {
                setIsEditing(false);
                setFeedback({
                  type: 'success',
                  text: 'Profile updated and saved to browser LocalStorage.',
                });
              }}
            />
          </div>
        )}
      </div>

      {/* Dashboard Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to="/profile/favorites/"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5 hover:border-[#1D4ED8]/40 dark:hover:border-[#38BDF8]/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">My Favorites</span>
            <Bookmark className="h-4 w-4 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0A192F] dark:text-white tabular-nums">
            {favorites.length}
          </p>
        </Link>

        <Link
          to="/profile/recent/"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5 hover:border-[#1D4ED8]/40 dark:hover:border-[#38BDF8]/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Recently Viewed</span>
            <Clock className="h-4 w-4 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0A192F] dark:text-white tabular-nums">
            {recentHistory.length}
          </p>
        </Link>

        <Link
          to="/submit/"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5 hover:border-[#1D4ED8]/40 dark:hover:border-[#38BDF8]/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">My Submitted Bots</span>
            <PlusCircle className="h-4 w-4 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0A192F] dark:text-white tabular-nums">
            {submittedBots.length}
          </p>
        </Link>
      </div>

      {/* Saved Favorites Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
            My Favorites
          </h2>
          <Link
            to="/profile/favorites/"
            className="text-xs font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
          >
            Manage all favorites
          </Link>
        </div>
        {favoriteBots.length === 0 ? (
          <EmptyState
            title="No saved bots yet"
            description="Bookmark bots anywhere in the directory to build your personal quick-launch list in this browser."
            secondaryAction={
              <Link
                to="/explore/"
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF]"
              >
                Explore Bots
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {favoriteBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
            Recently Viewed
          </h2>
          <Link
            to="/profile/recent/"
            className="text-xs font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
          >
            View full history
          </Link>
        </div>
        {recentBots.length === 0 ? (
          <EmptyState
            title="No recently viewed bots"
            description="Open any bot detail page to automatically keep track of bots you inspected."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {recentBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        )}
      </section>

      {/* My Submitted Bots */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
            My Submitted Bots
          </h2>
          <Link
            to="/submit/"
            className="text-xs font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
          >
            Submit another bot
          </Link>
        </div>
        {submittedBots.length === 0 ? (
          <EmptyState
            title="No bots submitted from this browser"
            description="Bots you publish from this browser will appear here for quick access."
            secondaryAction={
              <Link
                to="/submit/"
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF]"
              >
                Submit a Bot
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {submittedBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
