import React, { useEffect, useRef, useState } from 'react';
import { Megaphone, DollarSign } from 'lucide-react';
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOT_ID,
  isAdSenseConfigured,
  loadAdSenseScript,
} from '../utils/adsense';
import { getSessionGoAdFree } from '../utils/adSettingsUtils';

interface AdSenseBannerProps {
  onAdvertise?: () => void;
  onOpenMonetization?: () => void;
  className?: string;
}

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({
  onAdvertise,
  onOpenMonetization,
  className = '',
}) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [adReady, setAdReady] = useState(false);
  const [isAdFree, setIsAdFree] = useState<boolean>(() => {
    try {
      return getSessionGoAdFree();
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const syncAdFree = () => {
      try {
        setIsAdFree(getSessionGoAdFree());
      } catch {
        setIsAdFree(false);
      }
    };
    window.addEventListener('videx_go_ad_free_changed', syncAdFree);
    window.addEventListener('storage', syncAdFree);
    return () => {
      window.removeEventListener('videx_go_ad_free_changed', syncAdFree);
      window.removeEventListener('storage', syncAdFree);
    };
  }, []);

  const configured = isAdSenseConfigured();

  useEffect(() => {
    if (!configured || isAdFree || pushedRef.current) return;
    let active = true;
    loadAdSenseScript().then((loaded) => {
      if (!active || !loaded || !insRef.current || pushedRef.current) return;
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        pushedRef.current = true;
        setAdReady(true);
      } catch {
        setAdReady(false);
      }
    });
    return () => {
      active = false;
    };
  }, [configured, isAdFree]);

  if (isAdFree) return null;

  return (
    <section
      aria-label="Sponsorship and advertising"
      className={`w-full max-w-7xl mx-auto px-4 sm:px-6 my-6 ${className}`}
    >
      {configured ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 p-3 text-center overflow-hidden">
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1.5">
            Advertisement
          </div>
          <ins
            ref={insRef}
            className="adsbygoogle block w-full min-h-[90px]"
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={ADSENSE_SLOT_ID}
            data-ad-format="auto"
            data-full-width-responsive="true"
            data-ready={adReady ? 'true' : 'false'}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-r from-zinc-50 via-white to-amber-50/40 dark:from-zinc-900 dark:via-zinc-900 dark:to-amber-950/20 px-4 py-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#000033] text-amber-300 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                Direct Sponsorship Slot
              </p>
              <h3 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white truncate">
                Promote your business on Videx News
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onAdvertise && (
              <button
                type="button"
                onClick={onAdvertise}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
                id="btn-monetize-advertise"
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>Book an Ad</span>
              </button>
            )}
            {onOpenMonetization && (
              <button
                type="button"
                onClick={onOpenMonetization}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 text-xs font-bold transition-colors cursor-pointer"
                id="btn-monetize-hub"
              >
                <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Monetization Hub</span>
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
