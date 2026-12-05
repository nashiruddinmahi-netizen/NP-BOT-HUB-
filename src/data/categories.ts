import { BotCategoryName, CategoryDefinition } from '../types/bot';

export const CATEGORIES: CategoryDefinition[] = [
  {
    name: 'AI & Chatbots',
    slug: 'ai-chatbots',
    tagline: 'Conversational intelligence, summarization, and multimodal assistants inside Telegram.',
    description:
      'Explore AI-powered Telegram bots for document synthesis, voice-to-text transcription, language translation, and research workflows directly in chat.',
    accentHex: '#1D4ED8',
  },
  {
    name: 'Automation',
    slug: 'automation',
    tagline: 'Trigger webhooks, sync feeds, and route notifications automatically.',
    description:
      'Connect RSS feeds, webhook endpoints, scheduled alerts, and cross-platform triggers to automate repetitive group and personal tasks.',
    accentHex: '#0284C7',
  },
  {
    name: 'Productivity',
    slug: 'productivity',
    tagline: 'Capture notes, schedule reminders, and manage projects without leaving chat.',
    description:
      'Streamline personal and team organization with structured task capture, spaced reminders, calendar bridges, and bookmark organizers.',
    accentHex: '#0F766E',
  },
  {
    name: 'Business',
    slug: 'business',
    tagline: 'Customer support desks, invoicing helpers, and team operations tools.',
    description:
      'Operate community support tickets, CRM notifications, order updates, and team standups directly through structured Telegram bots.',
    accentHex: '#1E3A8A',
  },
  {
    name: 'Utilities',
    slug: 'utilities',
    tagline: 'Fast file converters, QR generators, unit tools, and link inspectors.',
    description:
      'Everyday single-purpose utility bots engineered for quick document conversion, URL inspection, DNS lookups, and formatting.',
    accentHex: '#334155',
  },
  {
    name: 'Media & Downloaders',
    slug: 'media-downloaders',
    tagline: 'Audio extraction, image compression, subtitle tools, and media formatting.',
    description:
      'Process media clips, compress high-resolution assets, extract audio tracks, and optimize video formats cleanly inside Telegram.',
    accentHex: '#2563EB',
  },
  {
    name: 'Entertainment',
    slug: 'entertainment',
    tagline: 'Curated trivia, music discovery, cinema lookups, and interactive stories.',
    description:
      'Discover interactive entertainment bots for film databases, daily trivia challenges, music metadata, and group engagement.',
    accentHex: '#0369A1',
  },
  {
    name: 'Education',
    slug: 'education',
    tagline: 'Flashcards, language practice, STEM calculators, and study companions.',
    description:
      'Build lasting study habits with spaced-repetition flashcard bots, vocabulary drills, math step solvers, and reference lookups.',
    accentHex: '#1D4ED8',
  },
  {
    name: 'Developer Tools',
    slug: 'developer-tools',
    tagline: 'GitHub webhooks, JSON formatters, uptime monitors, and API testers.',
    description:
      'Built for software engineers: monitor deployments, inspect API payloads, receive repository alerts, and validate regex directly in Telegram.',
    accentHex: '#0A192F',
  },
  {
    name: 'Security',
    slug: 'security',
    tagline: 'Group moderation, anti-spam shields, link scanners, and verification gates.',
    description:
      'Protect Telegram communities and personal accounts with captcha verification, phishing link checks, and automated moderation rules.',
    accentHex: '#0F172A',
  },
  {
    name: 'Games',
    slug: 'games',
    tagline: 'Turn-based strategy, word puzzles, chess matches, and inline multiplayer.',
    description:
      'Challenge friends or solo-play lightweight turn-based games, word puzzles, and classic strategy boards right inside any Telegram chat.',
    accentHex: '#0284C7',
  },
  {
    name: 'Other',
    slug: 'other',
    tagline: 'Specialized niche bots, community experiments, and regional tools.',
    description:
      'Unique community-submitted Telegram bots and experimental workflows that span beyond standard categories.',
    accentHex: '#475569',
  },
];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryByName(name: BotCategoryName | string): CategoryDefinition {
  return (
    CATEGORIES.find((c) => c.name.toLowerCase() === name.toLowerCase()) ||
    CATEGORIES[CATEGORIES.length - 1]
  );
}
