import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useDirectory } from '../context/DirectoryContext';
import {
  isProfileSetupDismissed,
  setProfileSetupDismissed,
} from '../services/localStorageService';
import { BrandLogo } from './BrandLogo';
import { ProfileForm } from './ProfileForm';

export const FirstVisitSetupModal: React.FC = () => {
  const { profile, importBackup } = useDirectory();
  const location = useLocation();
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const [dismissed, setDismissed] = useState<boolean>(() => isProfileSetupDismissed());
  const [importError, setImportError] = useState('');

  const isOnProfileRoute = location.pathname.startsWith('/profile');
  const shouldShow = !profile && !dismissed && !isOnProfileRoute;

  if (!shouldShow) {
    return null;
  }

  const handleDismiss = () => {
    setProfileSetupDismissed(true);
    setDismissed(true);
  };

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError('');
    if (file.size > 2 * 1024 * 1024) {
      setImportError('Backup file is too large (max 2 MB).');
      return;
    }

    try {
      const text = await file.text();
      const result = importBackup(text);
      if (!result.ok) {
        setImportError(result.message);
        return;
      }
      if (result.profileRestored) {
        setDismissed(true);
      } else {
        setImportError('Backup imported, but it did not contain a profile. Please finish setting up your profile below.');
      }
    } catch {
      setImportError('Unable to read the selected backup file.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A192F]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="npbh-first-visit-setup-title"
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] p-6 sm:p-7 shadow-xl text-[#0A192F] dark:text-slate-100">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <BrandLogo size="sm" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] dark:text-[#38BDF8]">
                First-Time Profile Setup
              </span>
            </div>
            <h2
              id="npbh-first-visit-setup-title"
              className="font-display text-xl font-bold tracking-tight text-[#0A192F] dark:text-white"
            >
              Set up your browser profile
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Your profile, saved favorites, and preferences are stored privately in this browser&apos;s
              LocalStorage and load automatically on future visits.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Skip profile setup for now"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#0A192F] dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-5 space-y-5">
          {importError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300"
            >
              {importError}
            </div>
          )}

          <ProfileForm
            mode="setup"
            onSuccess={() => {
              setDismissed(true);
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleBackupImport(e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Already have a backup? Import JSON</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              className="text-xs font-medium text-slate-500 hover:text-[#0A192F] dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
