import React, { useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const POPULAR_SUGGESTIONS = [
  'summarizer',
  'webhooks',
  'json',
  'reminders',
  'moderation',
  'chess',
];

interface SearchBarProps {
  value?: string;
  onChange?: (next: string) => void;
  onSubmitSearch?: (query: string) => void;
  navigateToSearch?: boolean;
  placeholder?: string;
  showSuggestions?: boolean;
  size?: 'md' | 'lg';
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSubmitSearch,
  navigateToSearch = false,
  placeholder = 'Search bots by name, @username, feature, or tag...',
  showSuggestions = false,
  size = 'md',
  className = '',
}) => {
  const [internalValue, setInternalValue] = useState('');
  const navigate = useNavigate();

  const controlled = typeof value === 'string';
  const query = controlled ? value : internalValue;

  const updateValue = (next: string) => {
    if (!controlled) setInternalValue(next);
    onChange?.(next);
  };

  const executeSearch = (targetQuery: string) => {
    const trimmed = targetQuery.trim();
    if (onSubmitSearch) {
      onSubmitSearch(trimmed);
      return;
    }
    if (navigateToSearch) {
      navigate(trimmed ? `/search/?q=${encodeURIComponent(trimmed)}` : '/search/');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const heightClass = size === 'lg' ? 'h-13' : 'h-11';

  return (
    <div className={className}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search Telegram bots"
        className={`relative flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1829] shadow-xs focus-within:border-[#1D4ED8] dark:focus-within:border-[#38BDF8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/15 transition-all ${heightClass}`}
      >
        <Search
          className="ml-4 h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => updateValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Search bots"
          className="h-full w-full bg-transparent px-3 text-sm text-[#0A192F] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              updateValue('');
              if (onSubmitSearch) onSubmitSearch('');
            }}
            aria-label="Clear search query"
            className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          className="mr-1.5 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Search</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>

      {showSuggestions && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-600 dark:text-slate-300">Popular searches:</span>
          {POPULAR_SUGGESTIONS.map((term, index) => (
            <React.Fragment key={term}>
              <button
                type="button"
                onClick={() => {
                  updateValue(term);
                  executeSearch(term);
                }}
                className="font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                {term}
              </button>
              {index < POPULAR_SUGGESTIONS.length - 1 && (
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
