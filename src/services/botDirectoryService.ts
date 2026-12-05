import { getActiveAppsScriptUrl } from '../config/sheetsIntegration';
import { getCategoryByName } from '../data/categories';
import { BotCategoryName, BotRecord, BotSubmissionInput, SubmissionResult } from '../types/bot';
import {
  checkSubmissionRateLimit,
  isValidTelegramBotUsername,
  normalizeTelegramUsername,
  recordSubmissionTimestamp,
  sanitizeExternalUrl,
  sanitizeMultilineText,
  sanitizePlainText,
  slugifyBotName,
} from '../utils/security';
import { recordSubmittedBotSlug } from './localStorageService';

function parseArrayField(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePlainText(String(item), 100)).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[,\n|]/)
      .map((item) => sanitizePlainText(item, 100))
      .filter(Boolean);
  }
  return [];
}

function normalizeRemoteBot(raw: Record<string, unknown>): BotRecord | null {
  const name = sanitizePlainText(raw.name, 80);
  const usernameCheck = isValidTelegramBotUsername(String(raw.telegram_username || ''));
  if (!name || !usernameCheck.valid) return null;

  const categoryMatch = getCategoryByName(String(raw.category || 'Other'));
  const rawStatus = String(raw.status || '').trim().toLowerCase();
  if (rawStatus !== 'published' && rawStatus !== 'featured') {
    return null;
  }

  const slug =
    sanitizePlainText(raw.slug, 90)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '') || slugifyBotName(name, usernameCheck.normalized);

  return {
    id: sanitizePlainText(raw.id, 64) || `sheet-${slug}`,
    name,
    slug,
    telegram_username: usernameCheck.normalized,
    description: sanitizeMultilineText(raw.description, 1000) || '',
    category: categoryMatch.name as BotCategoryName,
    image_url: sanitizeExternalUrl(String(raw.image_url || '')),
    features: parseArrayField(raw.features).slice(0, 8),
    tags: parseArrayField(raw.tags).slice(0, 10),
    capabilities: parseArrayField(raw.capabilities).slice(0, 6),
    website_url: sanitizeExternalUrl(String(raw.website_url || '')),
    submitted_by: sanitizePlainText(raw.submitted_by, 60) || 'Community Contributor',
    created_at: sanitizePlainText(raw.created_at, 40) || new Date().toISOString(),
    status: rawStatus === 'featured' ? 'featured' : 'published',
    featured: rawStatus === 'featured',
    trending: false,
    source: 'sheets',
  };
}

async function parseJsonOrThrowHelpful<T>(response: Response): Promise<T> {
  const rawText = await response.text();
  try {
    return JSON.parse(rawText) as T;
  } catch {
    if (/^\s*</.test(rawText)) {
      throw new Error(
        'Google Apps Script returned a sign-in or HTML page instead of JSON. Verify the Web App is deployed with "Who has access: Anyone" and uses the latest Code.gs.'
      );
    }
    throw new Error(`Directory service returned an invalid response (HTTP ${response.status}).`);
  }
}

export interface DirectoryFetchResult {
  bots: BotRecord[];
  sourceMode: 'live-sheets' | 'unconfigured' | 'unavailable';
  sheetsError?: string;
}

export async function fetchAllBots(): Promise<DirectoryFetchResult> {
  const appsScriptUrl = getActiveAppsScriptUrl();

  // 1. Prefer same-origin /api/bots proxy when running with Express server.ts
  // (avoids browser CORS / 302 redirect blocks on script.google.com).
  let shouldFallbackToDirect = false;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    const proxyRes = await fetch('/api/bots', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (proxyRes.status === 404 || proxyRes.status === 405 || proxyRes.status === 503) {
      shouldFallbackToDirect = true;
    } else {
      const payload = (await proxyRes.json().catch(() => null)) as {
        ok?: boolean;
        bots?: Record<string, unknown>[];
        error?: string;
        unconfigured?: boolean;
      } | null;

      if (payload?.unconfigured) {
        shouldFallbackToDirect = true;
      } else if (!proxyRes.ok || !payload || payload.ok === false) {
        return {
          bots: [],
          sourceMode: 'unavailable',
          sheetsError: payload?.error || `Directory service returned HTTP ${proxyRes.status}`,
        };
      } else {
        const remoteBots = (Array.isArray(payload.bots) ? payload.bots : [])
          .map(normalizeRemoteBot)
          .filter((item): item is BotRecord => Boolean(item));
        return {
          bots: mergeUniqueBots(remoteBots),
          sourceMode: 'live-sheets',
        };
      }
    }
  } catch {
    shouldFallbackToDirect = true;
  }

  if (!appsScriptUrl) {
    return {
      bots: [],
      sourceMode: shouldFallbackToDirect ? 'unconfigured' : 'unavailable',
    };
  }

  // 2. Fallback to direct Google Apps Script URL (for pure static hosting without server.ts)
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    const response = await fetch(`${appsScriptUrl}?action=list`, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Directory service returned HTTP ${response.status}`);
    }

    const payload = await parseJsonOrThrowHelpful<{
      ok?: boolean;
      bots?: Record<string, unknown>[];
      error?: string;
    }>(response);
    if (!payload || payload.ok === false) {
      throw new Error(payload?.error || 'Unexpected response from directory service');
    }

    const remoteBots = (Array.isArray(payload.bots) ? payload.bots : [])
      .map(normalizeRemoteBot)
      .filter((item): item is BotRecord => Boolean(item));

    return {
      bots: mergeUniqueBots(remoteBots),
      sourceMode: 'live-sheets',
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Google Apps Script service';
    return {
      bots: [],
      sourceMode: 'unavailable',
      sheetsError: message,
    };
  }
}

function mergeUniqueBots(list: BotRecord[]): BotRecord[] {
  const seenUsernames = new Set<string>();
  const seenSlugs = new Set<string>();
  const result: BotRecord[] = [];

  for (const bot of list) {
    const uKey = bot.telegram_username.toLowerCase();
    if (seenUsernames.has(uKey)) continue;
    let uniqueSlug = bot.slug;
    if (seenSlugs.has(uniqueSlug)) {
      uniqueSlug = `${uniqueSlug}-${uKey.replace(/[^a-z0-9]/g, '').slice(0, 5)}`;
    }
    seenUsernames.add(uKey);
    seenSlugs.add(uniqueSlug);
    result.push({ ...bot, slug: uniqueSlug });
  }

  return result;
}

export async function submitBotToDirectory(
  input: BotSubmissionInput,
  existingBots: BotRecord[]
): Promise<SubmissionResult> {
  // 1. Honeypot spam protection
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: false, message: 'Submission rejected by automated spam check.' };
  }

  // 2. Client rate limiting
  const rate = checkSubmissionRateLimit();
  if (!rate.allowed) {
    return {
      ok: false,
      message: `Submission limit reached. Please wait about ${rate.waitMinutes} minute(s) before submitting another bot.`,
    };
  }

  // 3. Field validation & sanitization
  const name = sanitizePlainText(input.name, 80);
  if (name.length < 2) {
    return { ok: false, message: 'Please enter a bot name (at least 2 characters).' };
  }

  const usernameCheck = isValidTelegramBotUsername(input.telegram_username);
  if (!usernameCheck.valid) {
    return { ok: false, message: usernameCheck.error || 'Invalid Telegram bot username.' };
  }

  const description = sanitizeMultilineText(input.description, 1000);
  if (description.length < 24) {
    return {
      ok: false,
      message: 'Please provide a clear bot description (at least 24 characters).',
    };
  }

  const category = getCategoryByName(input.category).name as BotCategoryName;
  const imageUrlRaw = input.image_url.trim();
  if (imageUrlRaw && !sanitizeExternalUrl(imageUrlRaw)) {
    return {
      ok: false,
      message: 'Bot image URL must start with https:// or http://.',
    };
  }

  const websiteUrlRaw = input.website_url.trim();
  if (websiteUrlRaw && !sanitizeExternalUrl(websiteUrlRaw)) {
    return {
      ok: false,
      message: 'Website URL must start with https:// or http://.',
    };
  }

  const features = input.features.map((f) => sanitizePlainText(f, 120)).filter(Boolean).slice(0, 8);
  if (features.length === 0) {
    return { ok: false, message: 'Please list at least one main feature of the bot.' };
  }

  const tags = input.tags
    .map((t) => sanitizePlainText(t.replace(/^#/, ''), 32).toLowerCase())
    .filter(Boolean)
    .slice(0, 8);

  const submittedBy = sanitizePlainText(input.submitted_by, 60);
  if (submittedBy.length < 2) {
    return { ok: false, message: 'Please enter a submitter display name.' };
  }

  // 4. Duplicate username detection against loaded directory
  const normalizedLower = normalizeTelegramUsername(usernameCheck.normalized).toLowerCase();
  const duplicate = existingBots.find(
    (b) => b.telegram_username.toLowerCase() === normalizedLower
  );
  if (duplicate) {
    return {
      ok: false,
      message: `${usernameCheck.normalized} is already listed in NP BOT HUB under "${duplicate.name}".`,
    };
  }

  const baseSlug = slugifyBotName(name, usernameCheck.normalized);
  const slugConflict = existingBots.some((b) => b.slug === baseSlug);
  const finalSlug = slugConflict
    ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
    : baseSlug;

  const previewRecord: BotRecord = {
    id: `bot-${Date.now().toString(36)}`,
    name,
    slug: finalSlug,
    telegram_username: usernameCheck.normalized,
    description,
    category,
    image_url: sanitizeExternalUrl(imageUrlRaw),
    features,
    tags,
    capabilities: ['Community Submitted'],
    website_url: sanitizeExternalUrl(websiteUrlRaw),
    submitted_by: submittedBy,
    created_at: new Date().toISOString(),
    status: 'published',
    featured: false,
    trending: false,
    source: 'sheets',
  };

  // 5. Shared Google Sheets / Apps Script Web App submission
  const appsScriptUrl = getActiveAppsScriptUrl();
  const submissionBody = JSON.stringify({
    action: 'submit',
    bot: {
      id: previewRecord.id,
      name: previewRecord.name,
      slug: previewRecord.slug,
      telegram_username: previewRecord.telegram_username,
      description: previewRecord.description,
      category: previewRecord.category,
      image_url: previewRecord.image_url,
      features: previewRecord.features.join(' | '),
      tags: previewRecord.tags.join(', '),
      website_url: previewRecord.website_url || '',
      submitted_by: previewRecord.submitted_by,
      created_at: previewRecord.created_at,
    },
  });

  try {
    // 1. Prefer same-origin /api/bots proxy (avoids browser CORS/302 redirect failures)
    let response: Response | null = null;
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 20000);
      const proxyResponse = await fetch('/api/bots', {
        method: 'POST',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NPBotHub',
        },
        body: submissionBody,
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (
        proxyResponse.status !== 404 &&
        proxyResponse.status !== 405 &&
        proxyResponse.status !== 503
      ) {
        response = proxyResponse;
      }
    } catch {
      // Fall back to direct Apps Script endpoint if /api/bots is unreachable (e.g. static host)
    }

    if (!response) {
      if (!appsScriptUrl) {
        return {
          ok: false,
          requiresConfig: true,
          message:
            'Shared Google Sheets publishing is not connected yet. Configure your Google Apps Script Web App URL before submitting.',
        };
      }
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 20000);
      response = await fetch(appsScriptUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: submissionBody,
        signal: controller.signal,
      });
      window.clearTimeout(timer);
    }

    const result = await parseJsonOrThrowHelpful<{
      ok?: boolean;
      error?: string;
      status?: string;
      bot?: Record<string, unknown>;
    }>(response);

    if (!response.ok || !result || !result.ok) {
      return {
        ok: false,
        message:
          result?.error ||
          `Submission failed: Directory service returned HTTP ${response.status}.`,
      };
    }

    const remoteStatus = String(
      result.status || result.bot?.status || 'published'
    ).toLowerCase();
    const isPendingReview = remoteStatus !== 'published' && remoteStatus !== 'featured';
    const returnedBot = (result.bot && normalizeRemoteBot(result.bot)) || previewRecord;
    const savedSlug = sanitizePlainText(result.bot?.slug || previewRecord.slug, 90) || previewRecord.slug;

    recordSubmittedBotSlug(savedSlug);
    recordSubmissionTimestamp();

    if (isPendingReview) {
      return {
        ok: true,
        mode: 'sheets',
        pendingReview: true,
        message:
          'Your bot submission was saved to the Google Sheets review queue and will appear publicly once approved.',
        bot: {
          ...previewRecord,
          id: sanitizePlainText(result.bot?.id || previewRecord.id, 64) || previewRecord.id,
          slug: savedSlug,
        },
      };
    }

    return {
      ok: true,
      mode: 'sheets',
      pendingReview: false,
      message: 'Published to the shared NP BOT HUB Google Sheet directory.',
      bot: returnedBot,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `Unable to submit via Google Apps Script: ${err.message}`
          : 'Unable to contact Google Apps Script Web App.',
    };
  }
}
