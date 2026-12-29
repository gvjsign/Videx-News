import React, { useState } from 'react';
import { ShieldAlert, ArrowRight, X } from 'lucide-react';

interface AdBlockerBannerProps {
  onLearnMore?: () => void;
}

export const AdBlockerBanner: React.FC<AdBlockerBannerProps> = ({ onLearnMore }) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-amber-100 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5 text-amber-900 dark:text-amber-200 text-sm flex flex-wrap items-center justify-between gap-3 z-50">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
        <p className="leading-snug">
          <strong>Ad-blocker detected!</strong> Watching ads helps support local journalism and the community journalists here at Videx News. Please consider whitelisting us.
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          id="btn-adblocker-learn-more"
          onClick={() => onLearnMore?.()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-950 text-white dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <span>Learn More</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          className="p-1 rounded-full hover:bg-amber-200 dark:hover:bg-amber-900 transition-colors"
          aria-label="Close banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
