import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { AVATAR_PRESETS } from '../services/localStorageService';
import { LocalUserProfile } from '../types/bot';
import { UserAvatar } from './UserAvatar';

interface ProfileFormProps {
  mode: 'setup' | 'edit';
  initialProfile?: LocalUserProfile | null;
  submitLabel?: string;
  onCancel?: () => void;
  onSuccess?: (profile: LocalUserProfile) => void;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
    throw new Error('Please choose a PNG, JPG, WebP, or GIF image file.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image file must be smaller than 5 MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/gif' && rawDataUrl.length <= 280_000) {
    return rawDataUrl;
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
    el.src = rawDataUrl;
  });

  const maxSide = 256;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image processing is unavailable in this browser.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const webp = canvas.toDataURL('image/webp', 0.84);
  if (webp.startsWith('data:image/webp') && webp.length <= 300_000) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', 0.85);
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  mode,
  initialProfile,
  submitLabel,
  onCancel,
  onSuccess,
}) => {
  const { saveProfile } = useDirectory();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayName, setDisplayName] = useState(initialProfile?.displayName || '');
  const [username, setUsername] = useState(initialProfile?.username?.replace(/^@/, '') || '');
  const [email, setEmail] = useState(initialProfile?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(initialProfile?.avatarUrl || '');
  const [avatarPresetId, setAvatarPresetId] = useState(
    initialProfile?.avatarPresetId || 'navy-grid'
  );
  const [bio, setBio] = useState(initialProfile?.bio || '');
  const [formError, setFormError] = useState('');
  const [processingImage, setProcessingImage] = useState(false);

  useEffect(() => {
    if (initialProfile) {
      setDisplayName(initialProfile.displayName);
      setUsername(initialProfile.username.replace(/^@/, ''));
      setEmail(initialProfile.email || '');
      setAvatarUrl(initialProfile.avatarUrl || '');
      setAvatarPresetId(initialProfile.avatarPresetId || 'navy-grid');
      setBio(initialProfile.bio || '');
    }
  }, [initialProfile]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setFormError('');
    setProcessingImage(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const result = saveProfile({
      displayName,
      username,
      email,
      avatarUrl,
      avatarPresetId,
      bio,
    });

    if (!result.ok || !result.profile) {
      setFormError(result.error || 'Unable to save profile to browser LocalStorage.');
      return;
    }

    onSuccess?.(result.profile);
  };

  const buttonText =
    submitLabel || (mode === 'setup' ? 'Create Local Profile' : 'Save Profile Changes');

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300"
        >
          {formError}
        </div>
      )}

      {/* Avatar Preview + Upload / URL Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#070E1A] p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <UserAvatar
            displayName={displayName || 'NP'}
            avatarUrl={avatarUrl}
            avatarPresetId={avatarPresetId}
            size="lg"
          />

          <div className="flex-1 space-y-2.5">
            <div>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Profile Picture (Optional)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Upload an image from your device or paste an image URL. Stored locally in your browser.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => void handleImageUpload(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={processingImage}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-3 py-1.5 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
                <span>{processingImage ? 'Processing...' : 'Upload Photo'}</span>
              </button>

              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove Photo</span>
                </button>
              )}
            </div>

            {!avatarUrl.startsWith('data:image/') && (
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.jpg (optional)"
                aria-label="Profile picture URL"
                className="h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-3 text-xs text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
              />
            )}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
            Fallback Avatar Theme
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {AVATAR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAvatarPresetId(preset.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  avatarPresetId === preset.id
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8] dark:border-[#38BDF8] dark:text-[#38BDF8]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] text-slate-600 dark:text-slate-300'
                }`}
              >
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold"
                  style={{ backgroundColor: preset.bg, color: preset.fg }}
                >
                  {preset.glyph}
                </span>
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Identity Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`profile-display-name-${mode}`}
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Display Name *
          </label>
          <input
            id={`profile-display-name-${mode}`}
            type="text"
            required
            maxLength={48}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g., Alex Rahman"
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`profile-username-${mode}`}
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Username *
          </label>
          <div className="relative mt-1.5">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400">
              @
            </span>
            <input
              id={`profile-username-${mode}`}
              type="text"
              required
              maxLength={32}
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/^@+/, ''))}
              placeholder="alex_builder"
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] pl-7 pr-3 font-mono text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor={`profile-email-${mode}`}
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Email (Optional)
        </label>
        <input
          id={`profile-email-${mode}`}
          type="email"
          maxLength={120}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com (optional)"
          className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`profile-bio-${mode}`}
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Bio (Optional)
          </label>
          <span className="text-[11px] text-slate-400 tabular-nums">{bio.length}/240</span>
        </div>
        <textarea
          id={`profile-bio-${mode}`}
          rows={3}
          maxLength={240}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Telegram bot enthusiast, automation builder, or curator..."
          className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 py-2 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none resize-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={processingImage}
          className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer disabled:opacity-50"
        >
          {buttonText}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};
