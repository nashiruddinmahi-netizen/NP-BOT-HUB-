/**
 * NP BOT HUB — Google Sheets & Google Apps Script Web App Integration Config
 *
 * IMPORTANT:
 * Do not place private OAuth secrets, service account keys, or private tokens here.
 * Only the public Google Apps Script Web App deployment URL (configured to accept
 * validated bot submissions and return public published rows) belongs here or in
 * Vite environment variables (`VITE_APPS_SCRIPT_URL`).
 *
 * Setup steps are documented in `/docs/GOOGLE_SHEETS_SETUP.md`.
 */

export const SHEETS_INTEGRATION_CONFIG = {
  /**
   * Google Apps Script Web App endpoint configured at build time (`VITE_APPS_SCRIPT_URL`).
   * Kept internal to service calls; never rendered in UI components.
   */
  appsScriptWebAppUrl: (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined)?.trim() || '',

  /**
   * Expected Google Sheet column headers in exact order.
   */
  columns: [
    'id',
    'name',
    'slug',
    'telegram_username',
    'description',
    'category',
    'image_url',
    'features',
    'tags',
    'website_url',
    'submitted_by',
    'created_at',
    'status',
  ] as const,
};

const CUSTOM_RUNTIME_URL_KEY = 'npbh_custom_apps_script_url_v1';

export function getActiveAppsScriptUrl(): string {
  if (SHEETS_INTEGRATION_CONFIG.appsScriptWebAppUrl) {
    return SHEETS_INTEGRATION_CONFIG.appsScriptWebAppUrl;
  }
  try {
    const saved = localStorage.getItem(CUSTOM_RUNTIME_URL_KEY)?.trim() || '';
    if (saved && /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return '';
}

export function setRuntimeAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) {
    try {
      localStorage.removeItem(CUSTOM_RUNTIME_URL_KEY);
    } catch {
      // Ignore
    }
    return true;
  }
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/i.test(trimmed)) {
    return false;
  }
  try {
    localStorage.setItem(CUSTOM_RUNTIME_URL_KEY, trimmed);
    return true;
  } catch {
    return false;
  }
}

export function isLiveSheetsConfigured(): boolean {
  return Boolean(getActiveAppsScriptUrl());
}
