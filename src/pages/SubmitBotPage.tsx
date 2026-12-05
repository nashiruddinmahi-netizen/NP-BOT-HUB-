import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, ExternalLink, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { SelectDropdown } from '../components/SelectDropdown';
import {
  isLiveSheetsConfigured,
  setRuntimeAppsScriptUrl,
} from '../config/sheetsIntegration';
import { useDirectory } from '../context/DirectoryContext';
import { CATEGORIES } from '../data/categories';
import { useDocumentSeo } from '../hooks/useDocumentSeo';
import { submitBotToDirectory } from '../services/botDirectoryService';
import { BotCategoryName, SubmissionResult } from '../types/bot';

export const SubmitBotPage: React.FC = () => {
  const { bots, profile, registerPublishedBot, refreshDirectory } = useDirectory();

  const [name, setName] = useState('');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<BotCategoryName>('AI & Chatbots');
  const [imageUrl, setImageUrl] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [submittedBy, setSubmittedBy] = useState(profile?.displayName || '');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successResult, setSuccessResult] = useState<SubmissionResult | null>(null);

  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [scriptUrlInput, setScriptUrlInput] = useState('');
  const [configFeedback, setConfigFeedback] = useState('');

  const liveConnected = isLiveSheetsConfigured();

  useEffect(() => {
    if (!submittedBy && profile?.displayName) {
      setSubmittedBy(profile.displayName);
    }
  }, [submittedBy, profile]);

  useDocumentSeo({
    title: 'Submit a Telegram Bot – NP BOT HUB',
    description:
      'Submit your Telegram bot to NP BOT HUB for review and inclusion in the shared Telegram bot directory.',
    path: '/submit/',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const features = featuresText
        .split(/\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);

      const tags = tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const result = await submitBotToDirectory(
        {
          name,
          telegram_username: telegramUsername,
          description,
          category,
          image_url: imageUrl,
          features,
          tags,
          website_url: websiteUrl,
          submitted_by: submittedBy,
          honeypot,
        },
        bots
      );

      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }

      if (result.bot && !result.pendingReview) {
        registerPublishedBot(result.bot);
      }
      setSuccessResult(result);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEndpoint = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = setRuntimeAppsScriptUrl(scriptUrlInput);
    if (!ok) {
      setConfigFeedback(
        'Please enter a valid Google Apps Script deployment URL (https://script.google.com/macros/s/.../exec) or leave blank to disconnect.'
      );
      return;
    }
    setConfigFeedback(
      scriptUrlInput.trim()
        ? 'Google Sheets API Connected.'
        : 'Disconnected custom endpoint.'
    );
    setScriptUrlInput('');
    void refreshDirectory();
  };

  if (successResult?.ok && successResult.bot) {
    const publishedBot = successResult.bot;

    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {successResult.pendingReview ? 'Submitted for Review' : 'Published to Directory'}
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0A192F] dark:text-white sm:text-3xl">
            {successResult.pendingReview
              ? `${publishedBot.name} is pending review`
              : `${publishedBot.name} is ready`}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {successResult.message}
          </p>

          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#070E1A] p-4 text-left text-xs space-y-1.5">
            <p>
              <span className="text-slate-500 dark:text-slate-400">Handle: </span>
              <span className="font-mono font-medium text-[#0A192F] dark:text-white">
                {publishedBot.telegram_username}
              </span>
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Category: </span>
              <span className="font-medium text-[#0A192F] dark:text-white">
                {publishedBot.category}
              </span>
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Status: </span>
              <span className="font-mono text-[#1D4ED8] dark:text-[#38BDF8]">
                {successResult.pendingReview ? 'Pending Review' : 'Published'}
              </span>
            </p>
            {!successResult.pendingReview && (
              <p>
                <span className="text-slate-500 dark:text-slate-400">Page Route: </span>
                <span className="font-mono text-[#1D4ED8] dark:text-[#38BDF8]">
                  /bots/{publishedBot.slug}/
                </span>
              </p>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {successResult.pendingReview ? (
              <Link
                to="/explore/"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors"
              >
                <span>Explore Directory</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to={`/bots/${publishedBot.slug}/`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors"
              >
                <span>View Bot Page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setSuccessResult(null);
                setName('');
                setTelegramUsername('');
                setDescription('');
                setImageUrl('');
                setFeaturesText('');
                setTagsText('');
                setWebsiteUrl('');
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Submit Another Bot
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A192F] dark:text-white">
            Submit a Telegram Bot
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Validated submissions are published directly to the shared NP BOT HUB directory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfigModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] px-3.5 py-2 text-xs font-medium text-[#0A192F] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start shrink-0"
        >
          <Settings2 className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
          <span>{liveConnected ? 'Sheets API Connected' : 'Configure Sheets Endpoint'}</span>
        </button>
      </div>

      {/* Honest Integration Status Notice */}
      {!liveConnected && (
        <div className="rounded-xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/20 p-5 text-sm text-amber-950 dark:text-amber-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="font-display font-semibold">
                Shared Google Sheets Endpoint Not Yet Configured
              </p>
              <p className="text-xs leading-relaxed opacity-90">
                To publish submissions to your shared Google Sheet, deploy{' '}
                <code className="font-mono">docs/google-apps-script/Code.gs</code> as a Web App and set{' '}
                <code className="font-mono">VITE_APPS_SCRIPT_URL</code> (or click{' '}
                <strong>Configure Sheets Endpoint</strong> above).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Submission Form */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 sm:p-8 space-y-6"
      >
        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {/* Honeypot anti-spam field */}
        <div aria-hidden="true" className="hidden">
          <label htmlFor="bot-website-confirm">Leave this field empty</label>
          <input
            id="bot-website-confirm"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="bot-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Bot Name *
            </label>
            <input
              id="bot-name"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your Telegram bot name"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bot-username" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Telegram Bot Username *
            </label>
            <input
              id="bot-username"
              type="text"
              required
              maxLength={64}
              value={telegramUsername}
              onChange={(e) => setTelegramUsername(e.target.value)}
              placeholder="@YourExampleBot"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 font-mono text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Must end in &quot;bot&quot; (5–32 chars, letters/numbers/underscores).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="bot-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Category *
            </label>
            <SelectDropdown
              id="bot-category"
              ariaLabel="Category"
              size="md"
              align="stretch"
              value={category}
              onChange={(val) => setCategory(val)}
              options={CATEGORIES.map((c) => ({ value: c.name, label: c.name }))}
              className="mt-1.5 w-full"
            />
          </div>

          <div>
            <label htmlFor="bot-submitter" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Submitter Display Name *
            </label>
            <input
              id="bot-submitter"
              type="text"
              required
              maxLength={60}
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              placeholder="Your name or studio"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="bot-description" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Bot Description *
          </label>
          <textarea
            id="bot-description"
            required
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe clearly what the bot does, who it helps, and how users interact with it in Telegram..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] p-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bot-features" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Main Features * (one per line or comma-separated)
          </label>
          <textarea
            id="bot-features"
            required
            rows={3}
            maxLength={600}
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            placeholder={'Instant inline search\nScheduled morning digests\nMarkdown export'}
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] p-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="bot-tags" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Tags (comma-separated)
            </label>
            <input
              id="bot-tags"
              type="text"
              maxLength={200}
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="webhooks, rss, alerts"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bot-image-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Bot Image URL (Optional, HTTPS)
            </label>
            <input
              id="bot-image-url"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/bot-icon.png"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="bot-website-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Website or Documentation URL (Optional, HTTPS)
          </label>
          <input
            id="bot-website-url"
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://docs.example.com"
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 text-sm text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Duplicate Telegram usernames are automatically detected and blocked.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>{submitting ? 'Publishing...' : 'Publish Bot'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>

      {/* Google Sheets Integration Status / Configuration Modal */}
      <Modal
        isOpen={configModalOpen}
        onClose={() => {
          setConfigModalOpen(false);
          setConfigFeedback('');
        }}
        title="Google Sheets Integration"
      >
        {liveConnected ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
              <CheckCircle2
                className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-display text-sm font-semibold text-[#0A192F] dark:text-white">
                  Google Sheets API Connected
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Live directory sync and automated bot publishing are active.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setConfigModalOpen(false);
                  setConfigFeedback('');
                }}
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveEndpoint} className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Enter your deployed Apps Script Web App endpoint to connect live reading and publishing
              with your directory database. Endpoint URLs are kept hidden once connected.
            </p>

            <div>
              <label
                htmlFor="apps-script-url-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Apps Script Web App Endpoint
              </label>
              <input
                id="apps-script-url-input"
                type="url"
                value={scriptUrlInput}
                onChange={(e) => setScriptUrlInput(e.target.value)}
                placeholder="Paste deployed Web App /exec endpoint"
                autoComplete="off"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#070E1A] px-3 font-mono text-xs text-[#0A192F] dark:text-white focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            {configFeedback && (
              <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#38BDF8]">
                {configFeedback}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <Link
                to="/about/"
                onClick={() => setConfigModalOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1D4ED8]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Read setup guide</span>
              </Link>
              <button
                type="submit"
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                Save Endpoint
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
