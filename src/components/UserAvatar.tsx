import React, { useEffect, useState } from 'react';
import { AVATAR_PRESETS } from '../services/localStorageService';

interface UserAvatarProps {
  displayName?: string;
  avatarUrl?: string;
  avatarPresetId?: string;
  size?: 'sm' | 'md' | 'lg';
}

const DIMENSION_MAP = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-20 w-20 text-xl',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  displayName = 'Explorer',
  avatarUrl = '',
  avatarPresetId = 'navy-grid',
  size = 'md',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [avatarUrl]);

  const preset = AVATAR_PRESETS.find((p) => p.id === avatarPresetId) || AVATAR_PRESETS[0];

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || preset.glyph;

  if (avatarUrl && !failed) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0 ${DIMENSION_MAP[size]}`}
      >
        <img
          src={avatarUrl}
          alt={`${displayName} avatar`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`${displayName} avatar`}
      style={{ backgroundColor: preset.bg, color: preset.fg }}
      className={`inline-flex items-center justify-center rounded-xl font-display font-bold tracking-tight border border-slate-200/30 dark:border-slate-700/50 shrink-0 select-none ${DIMENSION_MAP[size]}`}
    >
      {initials}
    </div>
  );
};
