import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchAllBots } from '../services/botDirectoryService';
import {
  applyTheme,
  clearAllFavorites as clearLocalFavorites,
  downloadLocalBackup,
  FavoriteEntry,
  getFavorites,
  getLocalProfile,
  getRecentlyViewed,
  getStoredTheme,
  getUserPreferences,
  importLocalBackup,
  RecentEntry,
  recordBotView,
  saveLocalProfile,
  saveUserPreferences,
  ThemeMode,
  toggleFavoriteBot,
} from '../services/localStorageService';
import { BotRecord, LocalUserProfile, UserPreferences } from '../types/bot';

interface DirectoryContextValue {
  bots: BotRecord[];
  loading: boolean;
  error: string | null;
  sourceMode: 'live-sheets' | 'unconfigured' | 'unavailable';
  sheetsError?: string;
  refreshDirectory: () => Promise<void>;
  registerPublishedBot: (bot: BotRecord) => void;
  favorites: FavoriteEntry[];
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (slug: string) => boolean;
  clearFavorites: () => void;
  recentHistory: RecentEntry[];
  markBotViewed: (slug: string) => void;
  profile: LocalUserProfile | null;
  refreshProfile: () => void;
  saveProfile: (input: {
    displayName: string;
    username: string;
    email?: string;
    bio?: string;
    avatarPresetId?: string;
    avatarUrl?: string;
  }) => { ok: boolean; profile?: LocalUserProfile; error?: string };
  preferences: UserPreferences;
  updatePreferences: (updates: Partial<UserPreferences>) => UserPreferences;
  exportBackup: () => void;
  importBackup: (rawJsonText: string) => {
    ok: boolean;
    message: string;
    profileRestored: boolean;
    favoritesCount: number;
  };
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const DirectoryContext = createContext<DirectoryContextValue | undefined>(undefined);

export const DirectoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bots, setBots] = useState<BotRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'live-sheets' | 'unconfigured' | 'unavailable'>('unconfigured');
  const [sheetsError, setSheetsError] = useState<string | undefined>(undefined);

  const [favorites, setFavorites] = useState<FavoriteEntry[]>(() => getFavorites());
  const [recentHistory, setRecentHistory] = useState<RecentEntry[]>(() => getRecentlyViewed());
  const [profile, setProfile] = useState<LocalUserProfile | null>(() => getLocalProfile());
  const [preferences, setPreferences] = useState<UserPreferences>(() => getUserPreferences());
  const [theme, setThemeState] = useState<ThemeMode>(() => getStoredTheme());

  const refreshDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAllBots();
      setBots(result.bots);
      setSourceMode(result.sourceMode);
      setSheetsError(result.sheetsError);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load bot directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshDirectory();
  }, [refreshDirectory]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const syncFavs = () => setFavorites(getFavorites());
    const syncRecent = () => setRecentHistory(getRecentlyViewed());
    const syncProfile = () => setProfile(getLocalProfile());
    const syncPrefs = () => setPreferences(getUserPreferences());
    const syncTheme = () => setThemeState(getStoredTheme());

    window.addEventListener('npbh:favorites-updated', syncFavs);
    window.addEventListener('npbh:recent-updated', syncRecent);
    window.addEventListener('npbh:profile-updated', syncProfile);
    window.addEventListener('npbh:preferences-updated', syncPrefs);

    const onStorage = () => {
      syncFavs();
      syncRecent();
      syncProfile();
      syncPrefs();
      syncTheme();
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('npbh:favorites-updated', syncFavs);
      window.removeEventListener('npbh:recent-updated', syncRecent);
      window.removeEventListener('npbh:profile-updated', syncProfile);
      window.removeEventListener('npbh:preferences-updated', syncPrefs);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const registerPublishedBot = useCallback((bot: BotRecord) => {
    setBots((prev) => {
      const filtered = prev.filter(
        (b) =>
          b.slug !== bot.slug &&
          b.telegram_username.toLowerCase() !== bot.telegram_username.toLowerCase()
      );
      return [bot, ...filtered];
    });
  }, []);

  const isFavorite = useCallback(
    (slug: string) => favorites.some((f) => f.slug === slug),
    [favorites]
  );

  const toggleFavorite = useCallback((slug: string) => {
    const added = toggleFavoriteBot(slug);
    setFavorites(getFavorites());
    return added;
  }, []);

  const clearFavorites = useCallback(() => {
    clearLocalFavorites();
    setFavorites([]);
  }, []);

  const markBotViewed = useCallback((slug: string) => {
    recordBotView(slug);
    setRecentHistory(getRecentlyViewed());
  }, []);

  const refreshProfile = useCallback(() => {
    setProfile(getLocalProfile());
  }, []);

  const saveProfile = useCallback(
    (input: {
      displayName: string;
      username: string;
      email?: string;
      bio?: string;
      avatarPresetId?: string;
      avatarUrl?: string;
    }) => {
      const result = saveLocalProfile(input);
      if (result.ok && result.profile) {
        setProfile(result.profile);
      }
      return result;
    },
    []
  );

  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    const next = saveUserPreferences(updates);
    setPreferences(next);
    return next;
  }, []);

  const exportBackup = useCallback(() => {
    downloadLocalBackup();
  }, []);

  const importBackup = useCallback((rawJsonText: string) => {
    const result = importLocalBackup(rawJsonText);
    if (result.ok) {
      setProfile(getLocalProfile());
      setFavorites(getFavorites());
      setRecentHistory(getRecentlyViewed());
      setPreferences(getUserPreferences());
      setThemeState(getStoredTheme());
    }
    return result;
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    applyTheme(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      return next;
    });
  }, []);

  return (
    <DirectoryContext.Provider
      value={{
        bots,
        loading,
        error,
        sourceMode,
        sheetsError,
        refreshDirectory,
        registerPublishedBot,
        favorites,
        isFavorite,
        toggleFavorite,
        clearFavorites,
        recentHistory,
        markBotViewed,
        profile,
        refreshProfile,
        saveProfile,
        preferences,
        updatePreferences,
        exportBackup,
        importBackup,
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </DirectoryContext.Provider>
  );
};

export function useDirectory(): DirectoryContextValue {
  const ctx = useContext(DirectoryContext);
  if (!ctx) {
    throw new Error('useDirectory must be used inside DirectoryProvider');
  }
  return ctx;
}
