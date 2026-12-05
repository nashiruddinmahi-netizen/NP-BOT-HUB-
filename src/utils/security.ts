/**
 * Security, sanitization, and validation utilities for untrusted user input
 * and external URLs. Never renders raw HTML.
 */

export function sanitizePlainText(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultilineText(input: unknown, maxLength = 2000): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function normalizeTelegramUsername(raw: string): string {
  const cleaned = sanitizePlainText(raw, 64).replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '');
  const withoutAt = cleaned.replace(/^@+/, '').split(/[/?#]/)[0].trim();
  return withoutAt ? `@${withoutAt}` : '';
}

export function isValidTelegramBotUsername(raw: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeTelegramUsername(raw);
  const handle = normalized.replace(/^@/, '');
  if (!handle) {
    return { valid: false, normalized: '', error: 'Telegram username is required.' };
  }
  if (handle.length < 5 || handle.length > 32) {
    return {
      valid: false,
      normalized,
      error: 'Telegram bot usernames must be between 5 and 32 characters.',
    };
  }
  if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(handle)) {
    return {
      valid: false,
      normalized,
      error: 'Username must start with a letter and contain only letters, numbers, or underscores.',
    };
  }
  if (!/bot$/i.test(handle)) {
    return {
      valid: false,
      normalized,
      error: 'Telegram bot usernames must end with "bot" (for example, @MyHelperBot).',
    };
  }
  return { valid: true, normalized };
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  // Allow relative local assets like /src/assets/... or /np-bot-hub-logo.jpg
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (!isSafeHttpUrl(trimmed)) return '';
  return trimmed;
}

export function getTelegramLaunchUrl(username: string): string {
  const handle = normalizeTelegramUsername(username).replace(/^@/, '');
  if (!handle || !/^[a-zA-Z0-9_]{5,32}$/.test(handle)) {
    return 'https://t.me/';
  }
  return `https://t.me/${encodeURIComponent(handle)}`;
}

export function slugifyBotName(name: string, fallbackHandle = ''): string {
  const base = sanitizePlainText(name || fallbackHandle, 80)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'telegram-bot';
}

const RATE_LIMIT_KEY = 'npbh_submission_timestamps_v1';
const MAX_SUBMISSIONS_WINDOW = 3;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function checkSubmissionRateLimit(): { allowed: boolean; waitMinutes?: number } {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const now = Date.now();
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const recent = timestamps.filter((ts) => typeof ts === 'number' && now - ts < WINDOW_MS);
    if (recent.length >= MAX_SUBMISSIONS_WINDOW) {
      const oldest = Math.min(...recent);
      const waitMs = WINDOW_MS - (now - oldest);
      return { allowed: false, waitMinutes: Math.max(1, Math.ceil(waitMs / 60000)) };
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

export function recordSubmissionTimestamp(): void {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const now = Date.now();
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const recent = timestamps.filter((ts) => typeof ts === 'number' && now - ts < WINDOW_MS);
    recent.push(now);
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
  } catch {
    // Ignore storage failures
  }
}
