import React, { useState, useEffect } from 'react';
import {
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Info,
  Lightbulb,
} from 'lucide-react';
import { getSessionGoAdFree, getSponsoredAdsEnabled } from '../utils/adSettingsUtils';
import { AdTipsModal } from './AdTipsModal';

export interface SponsorAd {
  id: string;
  brand: string;
  domain: string;
  headline: string;
  tagline: string;
  badgeText: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
  category: string;
  verifiedSponsor: boolean;
  highlightColor?: string;
}

const DEFAULT_SPONSOR_ADS: SponsorAd[] = [
  {
    id: 'ad-ap-fibernet',
    brand: 'AP FiberNet 5G',
    domain: 'apfibernet.in',
    headline: 'Ultra High-Speed Gigabit Fiber Across All 26 Districts',
    tagline: 'Connect your home & studio with 1 Gbps unlimited news streaming and crystal clear 4K.',
    badgeText: 'Official State Partner',
    ctaText: 'Check District Coverage',
    ctaUrl: 'https://apfibernet.in',
    imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80',
    category: 'Telecommunications',
    verifiedSponsor: true,
    highlightColor: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'ad-amaravati-summit',
    brand: 'Amaravati Global Summit',
    domain: 'amaravatisummit2026.org',
    headline: 'Andhra Pradesh Tech & Media Innovation Expo 2026',
    tagline: 'Join 5,000+ creators, tech leaders, and media pioneers. Early bird delegate passes open now.',
    badgeText: 'Trending Event',
    ctaText: 'Reserve Passes',
    ctaUrl: 'https://amaravatisummit2026.org',
    imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80',
    category: 'Technology & Media',
    verifiedSponsor: true,
    highlightColor: 'from-amber-500 to-rose-600',
  },
  {
    id: 'ad-gvk-creator-pro',
    brand: 'GVK Media Tech Pro',
    domain: 'gvkmedia.in/studios',
    headline: 'Pro 4K Wireless Live Streaming Kit for Mobile Journalists',
    tagline: 'Zero-latency mobile field transmitters, wireless lav mics & cloud teleprompter bundle.',
    badgeText: 'Exclusive 25% Off',
    ctaText: 'Explore Gear',
    ctaUrl: 'https://gvkmedia.in/studios',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    category: 'Broadcasting & Equipment',
    verifiedSponsor: true,
    highlightColor: 'from-emerald-600 to-teal-700',
  },
];

export const WatchPageAdSpace: React.FC = () => {
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [isAdInfoOpen, setIsAdInfoOpen] = useState(false);
  const [isAdTipsOpen, setIsAdTipsOpen] = useState(false);
  const [isSessionAdFree, setIsSessionAdFree] = useState<boolean>(() => getSessionGoAdFree());
  const [isAdsEnabled, setIsAdsEnabled] = useState<boolean>(() => getSponsoredAdsEnabled());

  useEffect(() => {
    const syncAdPrefs = () => {
      setIsSessionAdFree(getSessionGoAdFree());
      setIsAdsEnabled(getSponsoredAdsEnabled());
    };
    window.addEventListener('videx_go_ad_free_changed', syncAdPrefs);
    window.addEventListener('videx_sponsored_ad_settings_changed', syncAdPrefs);
    return () => {
      window.removeEventListener('videx_go_ad_free_changed', syncAdPrefs);
      window.removeEventListener('videx_sponsored_ad_settings_changed', syncAdPrefs);
    };
  }, []);

  // Rotate ad periodically every 16 seconds
  useEffect(() => {
    if (isSessionAdFree || !isAdsEnabled) return;
    const timer = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % DEFAULT_SPONSOR_ADS.length);
    }, 16000);
    return () => clearInterval(timer);
  }, [isSessionAdFree, isAdsEnabled]);

  const activeAd = DEFAULT_SPONSOR_ADS[currentAdIndex];

  const handleAdClick = () => {
    if (activeAd.ctaUrl) {
      window.open(activeAd.ctaUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (isSessionAdFree || !isAdsEnabled) {
    return null;
  }

  return (
    <div
      onClick={handleAdClick}
      className="w-full rounded-2xl bg-amber-50/60 dark:bg-zinc-900 border border-amber-200 dark:border-zinc-800 shadow-sm overflow-visible relative transition-all duration-300 hover:shadow-md hover:border-blue-400 dark:hover:border-blue-500/50 group/ad cursor-pointer select-none"
      id="watch-page-adspace-unit"
    >
      {/* Clean Sponsored Header without any settings or hide buttons */}
      <div className="flex items-center justify-between px-3.5 py-2 rounded-t-2xl bg-amber-100/70 dark:bg-zinc-800/40 border-b border-amber-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 rounded text-[9.5px] font-black tracking-wider uppercase bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
            Sponsored
          </span>
          <span className="text-[11.5px] font-bold text-zinc-700 dark:text-zinc-300 truncate max-w-[210px] flex items-center gap-1">
            {activeAd.brand}
            {activeAd.verifiedSponsor && (
              <span title="Verified Advertiser" className="inline-flex items-center text-blue-500">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              </span>
            )}
          </span>
        </div>

        {/* Sponsor carousel indicator dots & Ad Info hover tooltip */}
        <div className="flex items-center gap-2 relative" onClick={(e) => e.stopPropagation()}>
          <div
            className="relative"
            onMouseEnter={() => setIsAdInfoOpen(true)}
            onMouseLeave={() => setIsAdInfoOpen(false)}
          >
            <button
              type="button"
              id="watch-page-adspace-ad-info"
              onFocus={() => setIsAdInfoOpen(true)}
              onBlur={() => setIsAdInfoOpen(false)}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-amber-200/60 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              aria-label="Ad Info — Why am I seeing this ad?"
              aria-describedby={isAdInfoOpen ? 'watch-page-adspace-ad-info-tooltip' : undefined}
            >
              <Info className="w-3 h-3" />
              <span>Ad Info</span>
            </button>

            {isAdInfoOpen && (
              <div
                id="watch-page-adspace-ad-info-tooltip"
                role="tooltip"
                className="absolute top-full right-0 mt-1.5 z-50 w-64 rounded-xl bg-zinc-900 dark:bg-zinc-950 border border-zinc-700/80 shadow-xl p-3 text-left text-white pointer-events-none"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Ad Info · Why This Ad?
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                    Transparency
                  </span>
                </div>
                <p className="text-[11px] text-zinc-200 leading-relaxed">
                  You are seeing this ad from {activeAd.brand} based on the current page context ({activeAd.category}) and regional sponsor placement standards on Videx News.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            id="watch-page-adspace-ad-tips"
            onClick={() => setIsAdTipsOpen(true)}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-200/60 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
            title="Ad Tips & Privacy Controls"
            aria-label="Ad Tips"
          >
            <Lightbulb className="w-3 h-3" />
            <span>Ad Tips</span>
          </button>

          <div className="flex items-center gap-1">
            {DEFAULT_SPONSOR_ADS.map((ad, idx) => (
              <span
                key={ad.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentAdIndex
                    ? 'w-4 bg-blue-600 dark:bg-blue-400'
                    : 'w-1.5 bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Ad Creative Body */}
      <div className="p-3">
        <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-zinc-950 mb-2.5 shadow-xs border border-zinc-200/50 dark:border-zinc-800">
          <img
            src={activeAd.imageUrl}
            alt={activeAd.headline}
            className="w-full h-full object-cover group-hover/ad:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

          {/* Badge over image */}
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-white border border-white/20 flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-amber-400" />
            <span>{activeAd.badgeText}</span>
          </div>

          {/* Domain on bottom left */}
          <div className="absolute bottom-2 left-2 text-[10px] font-mono text-zinc-300 backdrop-blur-xs px-1.5 py-0.5 rounded bg-black/50">
            {activeAd.domain}
          </div>
        </div>

        {/* Ad Title & Copy */}
        <h4 className="font-bold text-[13px] leading-snug text-zinc-900 dark:text-zinc-100 group-hover/ad:text-blue-600 dark:group-hover/ad:text-blue-400 transition-colors line-clamp-2">
          {activeAd.headline}
        </h4>
        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed line-clamp-2">
          {activeAd.tagline}
        </p>

        {/* CTA Bar */}
        <div className="mt-3 flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
            {activeAd.category}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAdClick();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shadow-xs hover:shadow transition-all cursor-pointer group-hover/ad:translate-x-0.5"
          >
            <span>{activeAd.ctaText}</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      <AdTipsModal isOpen={isAdTipsOpen} onClose={() => setIsAdTipsOpen(false)} />
    </div>
  );
};
