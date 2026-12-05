import {
  DefaultExploreSort,
  LocalUserProfile,
  UserPreferences,
} from '../types/bot';
import {
  sanitizeExternalUrl,
  sanitizeMultilineText,
  sanitizePlainText,
} from '../utils/security';

const KEYS = {
  PROFILE: 'npbh_profile_v1',
  FAVORITES: 'npbh_favorites_v1',
  RECENT: 'npbh_recent_v1',
  THEME: 'npbh_theme_v1',
  PREFERENCES: 'npbh_preferences_v1',
  SUBMITTED_SLUGS: 'npbh_user_submitted_slugs_v1',
  SETUP_DISMISSED: 'npbh_setup_dismissed_v1',
} as const;

export const AVATAR_PRESETS = [
  { id: 'navy-grid', label: 'Navy Vector', bg: '#0A192F', fg: '#38BDF8', glyph: 'NB' },
  { id: 'cobalt-pulse', label: 'Cobalt Core', bg: '#1D4ED8', fg: '#FFFFFF', glyph: 'CP' },
  { id: 'ice-signal', label: 'Ice Signal', bg: '#0284C7', fg: '#F0F9FF', glyph: 'IS' },
  { id: 'slate-terminal', label: 'Slate Node', bg: '#1E293B', fg: '#93C5FD', glyph: 'SN' },
  { id: 'indigo-relay', label: 'Deep Relay', bg: '#1E3A8A', fg: '#E0F2FE', glyph: 'DR' },
];

const MAX_RECENT_HISTORY = 24;
const ALLOWED_SORTS: DefaultExploreSort[] = ['newest', 'featured', 'az', 'za'];
const DEFAULT_PREFERENCES: UserPreferences = {
  defaultSort: 'newest',
  defaultViewMode: 'grid',
  recordRecentHistory: true,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function sanitizeSlug(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 120);
}

export function normalizeLocalUsername(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const cleaned = sanitizePlainText(raw, 40).replace(/^@+/, '').trim();
  if (!cleaned) {
    return { valid: false, normalized: '', error: 'Username is required.' };
  }
  if (cleaned.length < 3 || cleaned.length > 32) {
    return {
      valid: false,
      normalized: cleaned ? `@${cleaned}` : '',
      error: 'Username must be between 3 and 32 characters.',
    };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(cleaned)) {
    return {
      valid: false,
      normalized: `@${cleaned}`,
      error: 'Username can only contain letters, numbers, and underscores.',
    };
  }
  return { valid: true, normalized: `@${cleaned}` };
}

export function validateOptionalEmail(raw: string): {
  valid: boolean;
  email: string;
  error?: string;
} {
  const cleaned = sanitizePlainText(raw, 120).trim();
  if (!cleaned) {
    return { valid: true, email: '' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
    return {
      valid: false,
      email: cleaned,
      error: 'Please enter a valid email address or leave it blank.',
    };
  }
  return { valid: true, email: cleaned };
}

export function sanitizeProfilePictureUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 400_000 ? trimmed : '';
  }
  return sanitizeExternalUrl(trimmed);
}

function resolveAvatarPresetId(raw: unknown): string {
  const cleaned = sanitizePlainText(raw, 32);
  return AVATAR_PRESETS.some((p) => p.id === cleaned) ? cleaned : 'navy-grid';
}

/* ---------- First-Visit Setup Prompt State ---------- */
export function isProfileSetupDismissed(): boolean {
  try {
    return localStorage.getItem(KEYS.SETUP_DISMISSED) === '1';
  } catch {
    return false;
  }
}

export function setProfileSetupDismissed(dismissed: boolean): void {
  try {
    if (dismissed) {
      localStorage.setItem(KEYS.SETUP_DISMISSED, '1');
    } else {
      localStorage.removeItem(KEYS.SETUP_DISMISSED);
    }
  } catch {
    // Ignore storage errors
  }
}

/* ---------- Theme ---------- */
export type ThemeMode = 'light' | 'dark';

export function getStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function applyTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.THEME, mode);
  } catch {
    // Ignore
  }
  if (mode === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

/* ---------- User Preferences ---------- */
export function getUserPreferences(): UserPreferences {
  const raw = readJson<Partial<UserPreferences> | null>(KEYS.PREFERENCES, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PREFERENCES };
  }
  return {
    defaultSort: ALLOWED_SORTS.includes(raw.defaultSort as DefaultExploreSort)
      ? (raw.defaultSort as DefaultExploreSort)
      : DEFAULT_PREFERENCES.defaultSort,
    defaultViewMode: raw.defaultViewMode === 'list' ? 'list' : 'grid',
    recordRecentHistory:
      typeof raw.recordRecentHistory === 'boolean'
        ? raw.recordRecentHistory
        : DEFAULT_PREFERENCES.recordRecentHistory,
  };
}

export function saveUserPreferences(updates: Partial<UserPreferences>): UserPreferences {
  const current = getUserPreferences();
  const next: UserPreferences = {
    defaultSort: ALLOWED_SORTS.includes(updates.defaultSort as DefaultExploreSort)
      ? (updates.defaultSort as DefaultExploreSort)
      : current.defaultSort,
    defaultViewMode:
      updates.defaultViewMode === 'list' || updates.defaultViewMode === 'grid'
        ? updates.defaultViewMode
        : current.defaultViewMode,
    recordRecentHistory:
      typeof updates.recordRecentHistory === 'boolean'
        ? updates.recordRecentHistory
        : current.recordRecentHistory,
  };
  writeJson(KEYS.PREFERENCES, next);
  window.dispatchEvent(new CustomEvent('npbh:preferences-updated'));
  return next;
}

/* ---------- Local Profile (100% Browser LocalStorage, No Deletion) ---------- */
export function getLocalProfile(): LocalUserProfile | null {
  const data = readJson<Partial<LocalUserProfile> | null>(KEYS.PROFILE, null);
  if (!data || typeof data !== 'object') return null;

  const displayName = sanitizePlainText(data.displayName, 48);
  if (!displayName) return null;

  const usernameCheck = normalizeLocalUsername(String(data.username || ''));
  const fallbackUsername = `@${displayName
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24) || 'explorer'}`;

  const emailCheck = validateOptionalEmail(String(data.email || ''));
  const now = new Date().toISOString();

  return {
    id: sanitizePlainText(data.id, 64) || `local-${Date.now().toString(36)}`,
    displayName,
    username: usernameCheck.valid ? usernameCheck.normalized : fallbackUsername,
    email: emailCheck.valid ? emailCheck.email : '',
    avatarUrl: sanitizeProfilePictureUrl(data.avatarUrl),
    avatarPresetId: resolveAvatarPresetId(data.avatarPresetId),
    bio: sanitizeMultilineText(data.bio || '', 240),
    createdAt: sanitizePlainText(data.createdAt, 40) || now,
    updatedAt: sanitizePlainText(data.updatedAt, 40) || now,
  };
}

export function saveLocalProfile(input: {
  displayName: string;
  username: string;
  email?: string;
  bio?: string;
  avatarPresetId?: string;
  avatarUrl?: string;
}): { ok: boolean; profile?: LocalUserProfile; error?: string } {
  const displayName = sanitizePlainText(input.displayName, 48);
  if (displayName.length < 2) {
    return { ok: false, error: 'Display Name must be at least 2 characters.' };
  }

  const usernameCheck = normalizeLocalUsername(input.username);
  if (!usernameCheck.valid) {
    return { ok: false, error: usernameCheck.error || 'Please enter a valid username.' };
  }

  const emailCheck = validateOptionalEmail(input.email || '');
  if (!emailCheck.valid) {
    return { ok: false, error: emailCheck.error || 'Please enter a valid email address.' };
  }

  const safeAvatarUrl = sanitizeProfilePictureUrl(input.avatarUrl || '');
  if (input.avatarUrl && input.avatarUrl.trim() && !safeAvatarUrl) {
    return {
      ok: false,
      error: 'Profile picture must be a valid https:// or http:// image URL or supported image upload (under 300 KB).',
    };
  }

  const existing = getLocalProfile();
  const now = new Date().toISOString();

  const profile: LocalUserProfile = {
    id: existing?.id || `local-${Date.now().toString(36)}`,
    displayName,
    username: usernameCheck.normalized,
    email: emailCheck.email,
    bio: sanitizeMultilineText(input.bio || '', 240),
    avatarPresetId: resolveAvatarPresetId(input.avatarPresetId || existing?.avatarPresetId),
    avatarUrl: safeAvatarUrl,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const written = writeJson(KEYS.PROFILE, profile);
  if (!written) {
    return {
      ok: false,
      error: 'Browser storage limit reached. Try using a smaller profile image or image URL.',
    };
  }

  setProfileSetupDismissed(false);
  window.dispatchEvent(new CustomEvent('npbh:profile-updated'));
  return { ok: true, profile };
}

/* ---------- Favorites ---------- */
export interface FavoriteEntry {
  slug: string;
  savedAt: string;
}

export function getFavorites(): FavoriteEntry[] {
  const list = readJson<FavoriteEntry[]>(KEYS.FAVORITES, []);
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const clean: FavoriteEntry[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const slug = sanitizeSlug(item.slug);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    clean.push({
      slug,
      savedAt: sanitizePlainText(item.savedAt, 40) || new Date().toISOString(),
    });
  }
  return clean;
}

export function isFavoriteBot(slug: string): boolean {
  return getFavorites().some((f) => f.slug === slug);
}

export function toggleFavoriteBot(slug: string): boolean {
  const cleanSlug = sanitizeSlug(slug);
  if (!cleanSlug) return false;
  const current = getFavorites();
  const exists = current.some((f) => f.slug === cleanSlug);
  const next = exists
    ? current.filter((f) => f.slug !== cleanSlug)
    : [{ slug: cleanSlug, savedAt: new Date().toISOString() }, ...current];
  writeJson(KEYS.FAVORITES, next);
  window.dispatchEvent(new CustomEvent('npbh:favorites-updated'));
  return !exists;
}

export function removeFavoriteBot(slug: string): void {
  const next = getFavorites().filter((f) => f.slug !== slug);
  writeJson(KEYS.FAVORITES, next);
  window.dispatchEvent(new CustomEvent('npbh:favorites-updated'));
}

export function clearAllFavorites(): void {
  writeJson(KEYS.FAVORITES, []);
  window.dispatchEvent(new CustomEvent('npbh:favorites-updated'));
}

/* ---------- Recently Viewed ---------- */
export interface RecentEntry {
  slug: string;
  viewedAt: string;
}

export function getRecentlyViewed(): RecentEntry[] {
  const list = readJson<RecentEntry[]>(KEYS.RECENT, []);
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const clean: RecentEntry[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const slug = sanitizeSlug(item.slug);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    clean.push({
      slug,
      viewedAt: sanitizePlainText(item.viewedAt, 40) || new Date().toISOString(),
    });
  }
  return clean.slice(0, MAX_RECENT_HISTORY);
}

export function recordBotView(slug: string): void {
  const cleanSlug = sanitizeSlug(slug);
  if (!cleanSlug) return;
  if (!getUserPreferences().recordRecentHistory) return;
  const current = getRecentlyViewed().filter((entry) => entry.slug !== cleanSlug);
  const next: RecentEntry[] = [
    { slug: cleanSlug, viewedAt: new Date().toISOString() },
    ...current,
  ].slice(0, MAX_RECENT_HISTORY);
  writeJson(KEYS.RECENT, next);
  window.dispatchEvent(new CustomEvent('npbh:recent-updated'));
}

export function clearRecentlyViewed(): void {
  writeJson(KEYS.RECENT, []);
  window.dispatchEvent(new CustomEvent('npbh:recent-updated'));
}

/* ---------- User Submitted Bots ---------- */
export function getUserSubmittedSlugs(): string[] {
  const list = readJson<string[]>(KEYS.SUBMITTED_SLUGS, []);
  if (!Array.isArray(list)) return [];
  return Array.from(new Set(list.map(sanitizeSlug).filter(Boolean)));
}

export function recordSubmittedBotSlug(slug: string): void {
  const cleanSlug = sanitizeSlug(slug);
  if (!cleanSlug) return;
  const current = getUserSubmittedSlugs().filter((s) => s !== cleanSlug);
  writeJson(KEYS.SUBMITTED_SLUGS, [cleanSlug, ...current]);
}

/* ---------- Backup Export & Import ---------- */
export interface LocalBackupPayload {
  app: 'NP BOT HUB';
  schemaVersion: 1;
  exportedAt: string;
  profile: LocalUserProfile | null;
  favorites: FavoriteEntry[];
  recentHistory: RecentEntry[];
  submittedSlugs: string[];
  preferences: UserPreferences;
  theme: ThemeMode;
}

export function exportLocalBackup(): LocalBackupPayload {
  return {
    app: 'NP BOT HUB',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    profile: getLocalProfile(),
    favorites: getFavorites(),
    recentHistory: getRecentlyViewed(),
    submittedSlugs: getUserSubmittedSlugs(),
    preferences: getUserPreferences(),
    theme: getStoredTheme(),
  };
}

export function downloadLocalBackup(): void {
  const payload = exportLocalBackup();
  const jsonText = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `np-bot-hub-backup-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function importLocalBackup(rawJsonText: string): {
  ok: boolean;
  message: string;
  profileRestored: boolean;
  favoritesCount: number;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    return {
      ok: false,
      message: 'The selected file is not valid JSON.',
      profileRestored: false,
      favoritesCount: 0,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      message: 'Invalid backup format. Expected a JSON backup object.',
      profileRestored: false,
      favoritesCount: 0,
    };
  }

  const data = parsed as Record<string, unknown>;
  const hasRecognizedKey =
    data.app === 'NP BOT HUB' ||
    'profile' in data ||
    'favorites' in data ||
    'preferences' in data ||
    'recentHistory' in data;

  if (!hasRecognizedKey) {
    return {
      ok: false,
      message: 'This JSON file does not match an NP BOT HUB backup export.',
      profileRestored: false,
      favoritesCount: 0,
    };
  }

  let profileRestored = false;
  if (data.profile && typeof data.profile === 'object' && !Array.isArray(data.profile)) {
    const rawProfile = data.profile as Record<string, unknown>;
    const displayName = sanitizePlainText(rawProfile.displayName, 48);
    if (displayName.length < 2) {
      return {
        ok: false,
        message: 'Backup profile is missing a valid Display Name.',
        profileRestored: false,
        favoritesCount: 0,
      };
    }

    const usernameCheck = normalizeLocalUsername(
      String(rawProfile.username || displayName.replace(/\s+/g, '_'))
    );
    if (!usernameCheck.valid) {
      return {
        ok: false,
        message: usernameCheck.error || 'Backup profile contains an invalid username.',
        profileRestored: false,
        favoritesCount: 0,
      };
    }

    const emailCheck = validateOptionalEmail(String(rawProfile.email || ''));
    const now = new Date().toISOString();
    const safeProfile: LocalUserProfile = {
      id: sanitizePlainText(rawProfile.id, 64) || `local-${Date.now().toString(36)}`,
      displayName,
      username: usernameCheck.normalized,
      email: emailCheck.valid ? emailCheck.email : '',
      bio: sanitizeMultilineText(rawProfile.bio || '', 240),
      avatarPresetId: resolveAvatarPresetId(rawProfile.avatarPresetId),
      avatarUrl: sanitizeProfilePictureUrl(rawProfile.avatarUrl),
      createdAt: sanitizePlainText(rawProfile.createdAt, 40) || now,
      updatedAt: now,
    };

    if (!writeJson(KEYS.PROFILE, safeProfile)) {
      return {
        ok: false,
        message: 'Browser LocalStorage quota exceeded while importing profile data.',
        profileRestored: false,
        favoritesCount: 0,
      };
    }
    setProfileSetupDismissed(false);
    profileRestored = true;
  }

  let favoritesCount = 0;
  if (Array.isArray(data.favorites)) {
    const seenFavs = new Set<string>();
    const cleanFavs: FavoriteEntry[] = [];
    for (const item of data.favorites) {
      if (!item || typeof item !== 'object') continue;
      const slug = sanitizeSlug((item as Record<string, unknown>).slug);
      if (!slug || seenFavs.has(slug)) continue;
      seenFavs.add(slug);
      cleanFavs.push({
        slug,
        savedAt:
          sanitizePlainText((item as Record<string, unknown>).savedAt, 40) ||
          new Date().toISOString(),
      });
    }
    writeJson(KEYS.FAVORITES, cleanFavs);
    favoritesCount = cleanFavs.length;
  }

  if (Array.isArray(data.recentHistory)) {
    const seenRecent = new Set<string>();
    const cleanRecent: RecentEntry[] = [];
    for (const item of data.recentHistory) {
      if (!item || typeof item !== 'object') continue;
      const slug = sanitizeSlug((item as Record<string, unknown>).slug);
      if (!slug || seenRecent.has(slug)) continue;
      seenRecent.add(slug);
      cleanRecent.push({
        slug,
        viewedAt:
          sanitizePlainText((item as Record<string, unknown>).viewedAt, 40) ||
          new Date().toISOString(),
      });
    }
    writeJson(KEYS.RECENT, cleanRecent.slice(0, MAX_RECENT_HISTORY));
  }

  if (Array.isArray(data.submittedSlugs)) {
    const cleanSlugs = Array.from(
      new Set(data.submittedSlugs.map(sanitizeSlug).filter(Boolean))
    );
    writeJson(KEYS.SUBMITTED_SLUGS, cleanSlugs);
  }

  if (data.preferences && typeof data.preferences === 'object' && !Array.isArray(data.preferences)) {
    const rawPrefs = data.preferences as Record<string, unknown>;
    saveUserPreferences({
      defaultSort: ALLOWED_SORTS.includes(rawPrefs.defaultSort as DefaultExploreSort)
        ? (rawPrefs.defaultSort as DefaultExploreSort)
        : DEFAULT_PREFERENCES.defaultSort,
      defaultViewMode: rawPrefs.defaultViewMode === 'list' ? 'list' : 'grid',
      recordRecentHistory:
        typeof rawPrefs.recordRecentHistory === 'boolean'
          ? rawPrefs.recordRecentHistory
          : DEFAULT_PREFERENCES.recordRecentHistory,
    });
  }

  if (data.theme === 'light' || data.theme === 'dark') {
    applyTheme(data.theme);
  }

  window.dispatchEvent(new CustomEvent('npbh:profile-updated'));
  window.dispatchEvent(new CustomEvent('npbh:favorites-updated'));
  window.dispatchEvent(new CustomEvent('npbh:recent-updated'));
  window.dispatchEvent(new CustomEvent('npbh:preferences-updated'));

  return {
    ok: true,
    message: profileRestored
      ? `Backup restored (${favoritesCount} saved favorite${favoritesCount === 1 ? '' : 's'}).`
      : `Backup data imported (${favoritesCount} saved favorite${favoritesCount === 1 ? '' : 's'}).`,
    profileRestored,
    favoritesCount,
  };
}
