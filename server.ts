import dotenv from 'dotenv';
import fs from 'node:fs';

dotenv.config({ override: true });
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getValidatedAppsScriptUrl(): string {
  const raw = (process.env.APPS_SCRIPT_URL || process.env.VITE_APPS_SCRIPT_URL || '').trim();
  if (!raw) return '';
  if (/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/i.test(raw)) {
    return raw;
  }
  return '';
}

async function parseAppsScriptResponse(response: globalThis.Response): Promise<{
  ok: boolean;
  error?: string;
  bots?: unknown[];
  bot?: Record<string, unknown>;
}> {
  const rawText = await response.text();
  try {
    return JSON.parse(rawText) as {
      ok: boolean;
      error?: string;
      bots?: unknown[];
      bot?: Record<string, unknown>;
    };
  } catch {
    const looksLikeHtml = /^\s*</.test(rawText);
    throw new Error(
      looksLikeHtml
        ? 'Google Apps Script returned an HTML page instead of JSON. Confirm the Web App is deployed with "Who has access: Anyone" and uses the latest Code.gs.'
        : `Google Apps Script returned an invalid non-JSON response (HTTP ${response.status}).`
    );
  }
}

async function createServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Server-side directory proxy when APPS_SCRIPT_URL is configured via server env
  app.get('/api/bots', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const endpoint = getValidatedAppsScriptUrl();
    if (!endpoint) {
      res.status(503).json({
        ok: false,
        unconfigured: true,
        error: 'Google Sheets directory endpoint is not configured on the server.',
      });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(`${endpoint}?action=list`, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
      });
      if (!response.ok) {
        res.status(502).json({ ok: false, error: `Directory service returned HTTP ${response.status}` });
        return;
      }
      const data = await parseAppsScriptResponse(response);
      if (!data.ok) {
        res.status(502).json(data);
        return;
      }
      res.json(data);
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to reach directory service.',
      });
    } finally {
      clearTimeout(timer);
    }
  });

  app.post('/api/bots', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.headers['x-requested-with'] !== 'NPBotHub') {
      res.status(403).json({ ok: false, error: 'Invalid request header.' });
      return;
    }
    const endpoint = getValidatedAppsScriptUrl();
    if (!endpoint) {
      res.status(503).json({
        ok: false,
        unconfigured: true,
        error: 'Google Sheets directory endpoint is not configured on the server.',
      });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    if (body.action !== 'submit' || !body.bot || typeof body.bot !== 'object') {
      res.status(400).json({ ok: false, error: 'Invalid bot submission payload.' });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'submit', bot: body.bot }),
        signal: controller.signal,
      });
      if (!response.ok) {
        res.status(502).json({ ok: false, error: `Directory service returned HTTP ${response.status}` });
        return;
      }
      const data = await parseAppsScriptResponse(response);
      res.json(data);
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to submit bot to directory service.',
      });
    } finally {
      clearTimeout(timer);
    }
  });

  // Ensure unknown /api/* routes return JSON 404
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found.' });
  });

  // Clean JSON error handler for malformed request bodies
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      if (err instanceof SyntaxError) {
        res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
        return;
      }
      res.status(500).json({ ok: false, error: 'Internal server error.' });
      return;
    }
    next(err);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { extensions: ['html'] }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[np-bot-hub] Server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

createServer().catch((err) => {
  console.error('[np-bot-hub] Failed to start server:', err);
  process.exit(1);
});
