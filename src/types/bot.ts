export type BotCategoryName =
  | 'AI & Chatbots'
  | 'Automation'
  | 'Productivity'
  | 'Business'
  | 'Utilities'
  | 'Media & Downloaders'
  | 'Entertainment'
  | 'Education'
  | 'Developer Tools'
  | 'Security'
  | 'Games'
  | 'Other';

export interface CategoryDefinition {
  name: BotCategoryName;
  slug: string;
  tagline: string;
  description: string;
  accentHex: string;
}

export type BotStatus = 'published' | 'featured';

export interface BotRecord {
  id: string;
  name: string;
  slug: string;
  telegram_username: string;
  description: string;
  category: BotCategoryName;
  image_url: string;
  features: string[];
  tags: string[];
  capabilities: string[];
  website_url?: string;
  submitted_by: string;
  created_at: string;
  status: BotStatus;
  featured?: boolean;
  trending?: boolean;
  source?: 'sheets';
}

export interface LocalUserProfile {
  id: string;
  displayName: string;
  username: string;
  email?: string;
  avatarUrl: string;
  avatarPresetId: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export type DefaultExploreSort = 'newest' | 'az' | 'za' | 'featured';

export interface UserPreferences {
  defaultSort: DefaultExploreSort;
  defaultViewMode: 'grid' | 'list';
  recordRecentHistory: boolean;
}

export interface BotSubmissionInput {
  name: string;
  telegram_username: string;
  description: string;
  category: BotCategoryName;
  image_url: string;
  features: string[];
  tags: string[];
  website_url: string;
  submitted_by: string;
  honeypot: string;
}

export interface SubmissionResult {
  ok: boolean;
  message: string;
  bot?: BotRecord;
  mode?: 'sheets';
  pendingReview?: boolean;
  requiresConfig?: boolean;
}
