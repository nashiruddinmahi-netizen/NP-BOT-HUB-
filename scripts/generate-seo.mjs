/**
 * Build-time SEO & Static Pre-Render Shell Generator for NP BOT HUB
 *
 * Run automatically after `vite build`:
 *   1. Emits `dist/404.html` for GitHub Pages SPA routing compatibility.
 *   2. Generates route-specific pre-rendered HTML shells with tailored `<title>`,
 *      `<meta name="description">`, OpenGraph tags, and canonical links for
 *      core pages, all 12 category pages, and known bot landing pages.
 *   3. Regenerates `dist/sitemap.xml` (optionally including live published rows
 *      from `VITE_APPS_SCRIPT_URL` if configured in the build environment).
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.warn('[generate-seo] dist/index.html not found; skipping.');
  process.exit(0);
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
const siteUrl = (process.env.VITE_SITE_URL || '').replace(/\/+$/, '');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteHtml({ routePath, title, description }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const canonicalUrl = siteUrl ? `${siteUrl}${routePath}` : routePath;

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );

  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  html = html.replace('</head>', `    ${canonicalTag}\n  </head>`);
  return html;
}

const staticRoutes = [
  {
    routePath: '/explore/',
    title: 'Explore Telegram Bot Directory – NP BOT HUB',
    description:
      'Browse the complete NP BOT HUB Telegram bot directory with category filters, sorting, and instant search.',
  },
  {
    routePath: '/search/',
    title: 'Search Telegram Bots – NP BOT HUB',
    description:
      'Search Telegram bots by name, @username, category, capabilities, or tags across NP BOT HUB.',
  },
  {
    routePath: '/submit/',
    title: 'Submit a Telegram Bot – NP BOT HUB',
    description:
      'Submit your Telegram bot to NP BOT HUB for automatic publishing with a dedicated landing page and QR code.',
  },
  {
    routePath: '/about/',
    title: 'About NP BOT HUB – Mission, Architecture & Guidelines',
    description:
      'Learn how NP BOT HUB works, how Telegram bots are discovered and published, and our community guidelines.',
  },
  {
    routePath: '/profile/',
    title: 'Local Profile – NP BOT HUB',
    description: 'Manage your browser-local NP BOT HUB profile, saved bots, and browsing history.',
  },
  {
    routePath: '/profile/favorites/',
    title: 'Saved Favorite Bots – NP BOT HUB',
    description: 'View and manage your browser-saved favorite Telegram bots on NP BOT HUB.',
  },
  {
    routePath: '/profile/recent/',
    title: 'Recently Viewed Bots – NP BOT HUB',
    description: 'Review your recently inspected Telegram bots stored locally in your browser.',
  },
  {
    routePath: '/profile/settings/',
    title: 'Profile Settings & Privacy – NP BOT HUB',
    description: 'Customize theme preferences and LocalStorage privacy controls on NP BOT HUB.',
  },
];

const categoryRoutes = [
  ['ai-chatbots', 'AI & Chatbots'],
  ['automation', 'Automation'],
  ['productivity', 'Productivity'],
  ['business', 'Business'],
  ['utilities', 'Utilities'],
  ['media-downloaders', 'Media & Downloaders'],
  ['entertainment', 'Entertainment'],
  ['education', 'Education'],
  ['developer-tools', 'Developer Tools'],
  ['security', 'Security'],
  ['games', 'Games'],
  ['other', 'Other'],
].map(([slug, name]) => ({
  routePath: `/category/${slug}/`,
  title: `${name} Telegram Bots – NP BOT HUB`,
  description: `Discover and launch ${name} Telegram bots on NP BOT HUB.`,
}));

async function fetchRemoteBotsIfConfigured() {
  const endpoint = (process.env.VITE_APPS_SCRIPT_URL || '').trim();
  if (!endpoint) return [];
  try {
    const res = await fetch(`${endpoint}?action=list`, { redirect: 'follow' });
    if (!res.ok) return [];
    const text = await res.text();
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.bots)) return [];
    return data.bots
      .filter((b) => b && b.slug && b.name && (b.status === 'published' || b.status === 'featured'))
      .map((b) => ({
        name: String(b.name),
        slug: String(b.slug),
        username: String(b.telegram_username || ''),
      }));
  } catch {
    return [];
  }
}

async function run() {
  const remoteBots = await fetchRemoteBotsIfConfigured();
  const seenSlugs = new Set();
  const allBots = remoteBots.filter((b) => {
    if (seenSlugs.has(b.slug)) return false;
    seenSlugs.add(b.slug);
    return true;
  });

  const botRoutes = allBots.map((b) => ({
    routePath: `/bots/${b.slug}/`,
    title: `${b.name} (${b.username}) – NP BOT HUB`,
    description: `Explore ${b.name} (${b.username}) features, capabilities, QR code, and Telegram launch link on NP BOT HUB.`,
  }));

  const allRoutes = [...staticRoutes, ...categoryRoutes, ...botRoutes];

  for (const route of allRoutes) {
    const cleanRel = route.routePath.replace(/^\/+|\/+$/g, '');
    if (!cleanRel) continue;
    const targetDir = path.join(distDir, cleanRel);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), buildRouteHtml(route), 'utf8');
  }

  // GitHub Pages SPA fallback
  fs.copyFileSync(indexHtmlPath, path.join(distDir, '404.html'));

  // Write updated sitemap.xml
  const sitemapEntries = ['/', ...allRoutes.map((r) => r.routePath)]
    .map((loc) => `  <url><loc>${escapeHtml(siteUrl ? `${siteUrl}${loc}` : loc)}</loc></url>`)
    .join('\n');
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `[generate-seo] Generated ${allRoutes.length} pre-rendered route shells, 404.html, and sitemap.xml.`
  );
}

run();
