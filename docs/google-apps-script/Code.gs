/**
 * NP BOT HUB — Google Apps Script Web App Backend
 *
 * Compatible with:
 * - server.ts (/api/bots GET & POST proxy)
 * - src/services/botDirectoryService.ts
 * - scripts/generate-seo.mjs
 *
 * Sheet Tab Managed Automatically:
 *   "Bots" (A1:M1):
 *   id | name | slug | telegram_username | description | category |
 *   image_url | features | tags | website_url | submitted_by | created_at | status
 *
 * Required Script Property (Project Settings -> Script properties):
 *   SPREADSHEET_ID : Your Google Spreadsheet ID (or full Google Sheets URL)
 *
 * Deployment Settings (Deploy -> New deployment -> Web app):
 *   Execute as     : Me
 *   Who has access : Anyone
 */

var SHEET_NAME = 'Bots';

var EXPECTED_HEADERS = [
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
];

var ALLOWED_CATEGORIES = [
  'AI & Chatbots',
  'Automation',
  'Productivity',
  'Business',
  'Utilities',
  'Media & Downloaders',
  'Entertainment',
  'Education',
  'Developer Tools',
  'Security',
  'Games',
  'Other',
];

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function extractSpreadsheetId(rawValue) {
  var trimmed = String(rawValue || '').trim();
  if (!trimmed) return '';
  var match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/i);
  if (match && match[1]) {
    return match[1];
  }
  return /^[a-zA-Z0-9-_]{20,80}$/.test(trimmed) ? trimmed : '';
}

function getConfiguredSpreadsheet() {
  var rawId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  var spreadsheetId = extractSpreadsheetId(rawId);
  if (!spreadsheetId) {
    throw new Error(
      'SPREADSHEET_ID is missing or invalid in Apps Script Script Properties.'
    );
  }
  return SpreadsheetApp.openById(spreadsheetId);
}

function getOrInitBotsSheet() {
  var ss = getConfiguredSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  var needsHeaders = sheet.getLastRow() === 0;
  if (!needsHeaders) {
    var firstCell = String(sheet.getRange(1, 1).getValue() || '').trim();
    if (!firstCell) {
      needsHeaders = true;
    }
  }

  if (needsHeaders) {
    var headerRange = sheet.getRange(1, 1, 1, EXPECTED_HEADERS.length);
    headerRange.setNumberFormat('@');
    headerRange.setValues([EXPECTED_HEADERS]);
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function appendTextRow(sheet, expectedHeaders, recordMap) {
  var rowValues = expectedHeaders.map(function (col) {
    return recordMap[col] !== undefined && recordMap[col] !== null
      ? String(recordMap[col])
      : '';
  });
  var nextRow = sheet.getLastRow() + 1;
  var range = sheet.getRange(nextRow, 1, 1, expectedHeaders.length);
  range.setNumberFormat('@');
  range.setValues([rowValues]);
  return nextRow;
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen || 500);
}

function preventFormulaPrefix(value) {
  if (!value) return '';
  if (/^[=+\-]/.test(value)) {
    return value.replace(/^[=+\-]+/, '').trim();
  }
  return value;
}

function isSafeHttpUrl(url) {
  if (!url) return true;
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(url.trim());
}

function normalizeFeaturesField(rawFeatures) {
  if (Array.isArray(rawFeatures)) {
    var parts = [];
    for (var i = 0; i < rawFeatures.length && i < 8; i++) {
      var item = preventFormulaPrefix(sanitizeText(String(rawFeatures[i] || ''), 120));
      if (item) parts.push(item);
    }
    return parts.join(' | ');
  }
  return preventFormulaPrefix(sanitizeText(String(rawFeatures || ''), 600));
}

function normalizeTagsField(rawTags) {
  if (Array.isArray(rawTags)) {
    var parts = [];
    for (var i = 0; i < rawTags.length && i < 10; i++) {
      var item = preventFormulaPrefix(
        sanitizeText(String(rawTags[i] || '').replace(/^#/, ''), 32).toLowerCase()
      );
      if (item) parts.push(item);
    }
    return parts.join(', ');
  }
  return preventFormulaPrefix(sanitizeText(String(rawTags || ''), 240));
}

function normalizeUsername(raw) {
  var cleaned = sanitizeText(String(raw || ''), 64).replace(
    /^https?:\/\/(t\.me|telegram\.me)\//i,
    ''
  );
  cleaned = cleaned.replace(/^@+/, '').split(/[/?#]/)[0].trim();
  return cleaned ? '@' + cleaned : '';
}

function isValidBotUsername(username) {
  var handle = username.replace(/^@/, '');
  if (handle.length < 5 || handle.length > 32) return false;
  if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(handle)) return false;
  return /bot$/i.test(handle);
}

function resolveCategory(rawCategory) {
  var cleaned = sanitizeText(String(rawCategory || ''), 50).toLowerCase();
  for (var i = 0; i < ALLOWED_CATEGORIES.length; i++) {
    if (ALLOWED_CATEGORIES[i].toLowerCase() === cleaned) {
      return ALLOWED_CATEGORIES[i];
    }
  }
  return 'Other';
}

function slugify(text) {
  var slug = sanitizeText(String(text || ''), 90)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'telegram-bot';
}

function mapRowToObject(headers, row) {
  var obj = {};
  for (var i = 0; i < headers.length; i++) {
    if (headers[i]) {
      obj[headers[i]] = row[i];
    }
  }
  return obj;
}

function handleBotSubmit(body) {
  if (!body.bot || typeof body.bot !== 'object' || Array.isArray(body.bot)) {
    return jsonResponse({ ok: false, error: 'Bot payload object is required.' });
  }

  var input = body.bot;
  var name = preventFormulaPrefix(sanitizeText(String(input.name || ''), 80));
  var username = normalizeUsername(String(input.telegram_username || ''));
  var description = preventFormulaPrefix(sanitizeText(String(input.description || ''), 1000));
  var category = resolveCategory(String(input.category || 'Other'));
  var imageUrl = sanitizeText(String(input.image_url || ''), 400);
  var features = normalizeFeaturesField(input.features);
  var tags = normalizeTagsField(input.tags);
  var websiteUrl = sanitizeText(String(input.website_url || ''), 400);
  var submittedBy = preventFormulaPrefix(sanitizeText(String(input.submitted_by || ''), 60));

  if (name.length < 2) {
    return jsonResponse({ ok: false, error: 'Bot name must be at least 2 characters.' });
  }
  if (!isValidBotUsername(username)) {
    return jsonResponse({
      ok: false,
      error: 'Invalid Telegram bot username. Must be 5-32 chars and end in "bot".',
    });
  }
  if (description.length < 24) {
    return jsonResponse({ ok: false, error: 'Description must be at least 24 characters.' });
  }
  if (!features) {
    return jsonResponse({ ok: false, error: 'At least one main feature is required.' });
  }
  if (submittedBy.length < 2) {
    return jsonResponse({ ok: false, error: 'Submitter display name is required.' });
  }
  if (!isSafeHttpUrl(imageUrl)) {
    return jsonResponse({ ok: false, error: 'Bot image URL must use http:// or https://.' });
  }
  if (!isSafeHttpUrl(websiteUrl)) {
    return jsonResponse({ ok: false, error: 'Website URL must use http:// or https://.' });
  }

  var sheet = getOrInitBotsSheet();
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) {
    return String(h || '').trim();
  });

  var usernameCol = headers.indexOf('telegram_username');
  var slugCol = headers.indexOf('slug');
  if (usernameCol === -1) usernameCol = EXPECTED_HEADERS.indexOf('telegram_username');
  if (slugCol === -1) slugCol = EXPECTED_HEADERS.indexOf('slug');

  var normalizedTarget = username.toLowerCase();
  var existingSlugs = {};

  for (var i = 1; i < values.length; i++) {
    var existingUser = normalizeUsername(String(values[i][usernameCol] || '')).toLowerCase();
    if (existingUser && existingUser === normalizedTarget) {
      return jsonResponse({
        ok: false,
        error: username + ' is already listed in the directory.',
      });
    }
    var existingSlug = String(values[i][slugCol] || '').trim().toLowerCase();
    if (existingSlug) {
      existingSlugs[existingSlug] = true;
    }
  }

  var baseSlug = slugify(input.slug || name);
  var slug = existingSlugs[baseSlug]
    ? baseSlug + '-' + new Date().getTime().toString(36).slice(-4)
    : baseSlug;

  var id = 'bot-' + new Date().getTime().toString(36);
  var createdAt = new Date().toISOString();

  // Valid submissions are published directly to the live directory.
  var recordMap = {
    id: id,
    name: name,
    slug: slug,
    telegram_username: username,
    description: description,
    category: category,
    image_url: imageUrl,
    features: features,
    tags: tags,
    website_url: websiteUrl,
    submitted_by: submittedBy,
    created_at: createdAt,
    status: 'published',
  };

  appendTextRow(sheet, EXPECTED_HEADERS, recordMap);
  SpreadsheetApp.flush();
  Logger.log('[np-bot-hub] Published submission: ' + username + ' (' + id + ')');

  return jsonResponse({
    ok: true,
    status: 'published',
    bot: recordMap,
  });
}

function doGet(e) {
  try {
    var action = e && e.parameter && e.parameter.action ? String(e.parameter.action).trim() : 'list';
    if (action !== 'list') {
      return jsonResponse({ ok: false, error: 'Unsupported GET action.' });
    }

    var sheet = getOrInitBotsSheet();
    var values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse({ ok: true, bots: [] });
    }

    var headers = values[0].map(function (h) {
      return String(h || '').trim();
    });
    var bots = [];

    for (var i = 1; i < values.length; i++) {
      var record = mapRowToObject(headers, values[i]);
      if (!record.name || !record.telegram_username) {
        continue;
      }
      var status = String(record.status || '').trim().toLowerCase();
      if (status === 'published' || status === 'featured') {
        bots.push(record);
      }
    }

    return jsonResponse({ ok: true, bots: bots });
  } catch (err) {
    Logger.log('[np-bot-hub] doGet error: ' + (err && err.stack ? err.stack : err));
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Failed to load bots from Google Sheets.',
    });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return jsonResponse({
      ok: false,
      error: 'Directory is busy. Please try again in a moment.',
    });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Empty request body.' });
    }

    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ ok: false, error: 'Invalid JSON request body.' });
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ ok: false, error: 'Invalid request payload.' });
    }

    var action = body.action ? String(body.action).trim() : '';
    if (action === 'submit') {
      return handleBotSubmit(body);
    }

    return jsonResponse({ ok: false, error: 'Unsupported POST action.' });
  } catch (err) {
    Logger.log('[np-bot-hub] doPost error: ' + (err && err.stack ? err.stack : err));
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Request failed.',
    });
  } finally {
    lock.releaseLock();
  }
}
