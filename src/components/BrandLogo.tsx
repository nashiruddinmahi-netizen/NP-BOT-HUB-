import React, { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-[50px]',
  md: 'h-11 w-[60px]',
  lg: 'h-14 w-[76px]',
};

/**
 * Official NP BOT HUB BrandLogo component.
 * Preserves the exact original aspect ratio (738x544), colors, and artwork
 * using object-fit: contain without recoloring or distortion.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={`inline-flex items-center justify-center rounded-md bg-[#F8FAFC] px-1.5 py-0.5 ring-1 ring-slate-200/80 dark:ring-slate-700/60 shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgFailed ? (
        <img
          src="/np-bot-hub-logo.jpg"
          alt="NP BOT HUB Official Logo"
          width={738}
          height={544}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain select-none"
        />
      ) : (
        <span className="font-display text-[11px] font-bold tracking-tight text-[#0A192F] whitespace-nowrap">
          NP BOT HUB
        </span>
      )}
    </span>
  );
};
