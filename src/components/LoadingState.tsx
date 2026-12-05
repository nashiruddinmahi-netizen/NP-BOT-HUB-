import React from 'react';

interface LoadingStateProps {
  count?: number;
  label?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  count = 6,
  label = 'Loading directory entries...',
}) => {
  return (
    <div aria-busy="true" aria-label={label}>
      <p className="sr-only">{label}</p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-5"
          >
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse shrink-0" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-3/4 rounded bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-slate-200/60 dark:bg-slate-800/80 animate-pulse" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full rounded bg-slate-200/60 dark:bg-slate-800/80 animate-pulse" />
              <div className="h-3 w-5/6 rounded bg-slate-200/60 dark:bg-slate-800/80 animate-pulse" />
            </div>
            <div className="mt-5 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="h-8 w-28 rounded-lg bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
              <div className="h-8 w-16 rounded-lg bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
