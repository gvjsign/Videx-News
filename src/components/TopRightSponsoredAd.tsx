import React, { useState, useEffect, useMemo } from 'react';
import { 
  ExternalLink, X, Info, ShieldCheck, 
  Volume2, VolumeX, ChevronRight, ChevronLeft, 
  RotateCw, Check, Share2, QrCode, Lightbulb
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { AdTipsModal } from './AdTipsModal';
import { VidexAd } from '../types';
import { getStoredVidexAds, AI_VIDEO_MOTION_ADS } from '../data/ads';
import {
  filterAdsByPreferences,
  getSponsoredAdsEnabled,
  getSessionGoAdFree,
  getPreferredAdCategory,
  getSponsoredRotationSecs,
  getSponsoredRotationMode,
  SponsoredRotationMode,
  getSponsoredPlacements,
} from '../utils/adSettingsUtils';
import { getStoredChannelSponsoredAds, updateChannelSponsoredAd, CHANNEL_SPONSORED_ADS_EVENT } from '../utils/channelSponsoredAdUtils';
import { initGoogleAnalytics, trackAdSpaceClick } from '../utils/googleAnalytics';

export interface TopRightSponsoredAdProps {
  placement?: 'sidebar' | 'player-overlay' | 'fixed-floating' | 'header-badge' | 'mini-watch';
  onClose?: () => void;
  onPostAdClick?: () => void;
  className?: string;
  autoRotateSeconds?: number;
}

// Fallback high-impact broadcast sponsors if none stored
const DEFAULT_BROADCAST_SPONSORS: Partial<VidexAd>[] = [
  {
    id: 'sponsor-cloud-01',
    advertiser: 'Apex Cloud & AI',
    title: 'Autonomous Enterprise Cloud Intelligence',
    description: 'Next-gen distributed cloud orchestration and real-time LLM clusters built for mission-critical broadcasts.',
    category: 'SaaS & Cloud Software',
    badge: 'SPONSORED',
    rating: 4.9,
    ctaText: 'Visit Sponsor',
    targetUrl: 'https://apexcloud.ai',
    mediaUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    colorTheme: 'from-blue-600 via-indigo-700 to-zinc-950',
    overlayText: 'Accelerate at Light Speed'
  },
  {
    id: 'sponsor-energy-02',
    advertiser: 'Aura Green Energy',
    title: 'Zero-Emission Grid Scale Battery Systems',
    description: 'Powering critical infrastructure with autonomous solar storage microgrids and 99.999% uptime guarantees.',
    category: 'Solar Energy & Cleantech',
    badge: 'SPONSORED',
    rating: 4.8,
    ctaText: 'Explore Microgrids',
    targetUrl: 'https://auragreen.energy',
    mediaUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=800&auto=format&fit=crop&q=80',
    colorTheme: 'from-emerald-600 via-teal-700 to-zinc-950',
    overlayText: 'Clean Industrial Power'
  },
  {
    id: 'sponsor-realestate-03',
    advertiser: 'Skyline Luxury Towers',
    title: 'Ultra-Luxury Smart Waterfront Residences',
    description: 'Architectural penthouses with private helipad, biometric elevators, and panoramic coastal ocean views.',
    category: 'Real Estate & Luxury',
    badge: 'FEATURED SPONSOR',
    rating: 5.0,
    ctaText: 'View Properties',
    targetUrl: 'https://skylinepenthouses.com',
    mediaUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80',
    colorTheme: 'from-amber-600 via-orange-700 to-zinc-950',
    overlayText: 'Pre-Booking Now Open'
  }
];

export const TopRightSponsoredAd: React.FC<TopRightSponsoredAdProps> = ({
  placement = 'sidebar',
  onClose,
  onPostAdClick,
  className = '',
  autoRotateSeconds = 12
}) => {
  const [ads, setAds] = useState<Partial<VidexAd>[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isAdInfoOpen, setIsAdInfoOpen] = useState(false);
  const [isAdTipsOpen, setIsAdTipsOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isRefreshingAd, setIsRefreshingAd] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  const [isQrPulseActive, setIsQrPulseActive] = useState(false);
  const [isClickAnimating, setIsClickAnimating] = useState(false);
  const qrPulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickFeedbackTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const gaLogTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isAdGloballyEnabled, setIsAdGloballyEnabled] = useState<boolean>(() => getSponsoredAdsEnabled());
  const [isSessionAdFree, setIsSessionAdFree] = useState<boolean>(() => getSessionGoAdFree());
  const [preferredCategory, setPreferredCategory] = useState<string>(() => getPreferredAdCategory());
  const [activeRotationSecs, setActiveRotationSecs] = useState<number>(() => autoRotateSeconds || getSponsoredRotationSecs());
  const [activeRotationMode, setActiveRotationMode] = useState<SponsoredRotationMode>(() => getSponsoredRotationMode());
  const [isPlacementPermitted, setIsPlacementPermitted] = useState<boolean>(() => {
    const config = getSponsoredPlacements();
    if (placement === 'sidebar') return config.sidebar;
    if (placement === 'player-overlay') return config.playerOverlay;
    if (placement === 'fixed-floating') return config.fixedFloating;
    return true;
  });

  const loadAds = (mode: 'initial' | 'advance' | 'preserve' = 'initial') => {
    try {
      const enabled = getSponsoredAdsEnabled();
      setIsAdGloballyEnabled(enabled);
      setIsSessionAdFree(getSessionGoAdFree());
      setPreferredCategory(getPreferredAdCategory());
      setActiveRotationSecs(autoRotateSeconds || getSponsoredRotationSecs());
      setActiveRotationMode(getSponsoredRotationMode());

      const config = getSponsoredPlacements();
      if (placement === 'sidebar') setIsPlacementPermitted(config.sidebar);
      else if (placement === 'player-overlay') setIsPlacementPermitted(config.playerOverlay);
      else if (placement === 'fixed-floating') setIsPlacementPermitted(config.fixedFloating);
      else setIsPlacementPermitted(true);

      const channelPlaceholders = getStoredChannelSponsoredAds()
        .filter((a) => a.isActive)
        .map((a) => ({
          id: a.id,
          title: a.title,
          advertiser: a.advertiser,
          category: a.category,
          mediaUrl: a.imageUrl,
          targetUrl: a.targetUrl,
          ctaText: a.ctaText,
          description: a.description,
          badge: a.badge,
          rating: 4.9,
          colorTheme: 'from-blue-600 via-indigo-700 to-zinc-950',
          overlayText: a.advertiser,
        }));

      const stored = getStoredVidexAds();
      const active = stored.filter(a => a.isActive);
      let rawList: Partial<VidexAd>[] = [];
      if (channelPlaceholders.length > 0) {
        rawList = [...channelPlaceholders, ...active];
      } else if (active.length > 0) {
        rawList = active;
      } else if (AI_VIDEO_MOTION_ADS && AI_VIDEO_MOTION_ADS.length > 0) {
        rawList = [...DEFAULT_BROADCAST_SPONSORS, ...AI_VIDEO_MOTION_ADS.slice(0, 5)];
      } else {
        rawList = DEFAULT_BROADCAST_SPONSORS;
      }

      // Filter by user blocked categories and blocked keywords!
      const eligible = filterAdsByPreferences(rawList);
      setAds(eligible);

      // Cycle to next banner on feed refresh or manual ad refresh
      try {
        if (eligible.length > 0) {
          if (mode === 'advance') {
            setCurrentIndex((prev) => (prev + 1) % eligible.length);
          } else if (mode === 'preserve') {
            setCurrentIndex((prev) => prev % eligible.length);
          } else {
            const refreshCount = Number(sessionStorage.getItem('videx_feed_refresh_rotation_count') || '0');
            setCurrentIndex(refreshCount % eligible.length);
          }
        }
      } catch {}
    } catch {
      const fallback = filterAdsByPreferences(DEFAULT_BROADCAST_SPONSORS);
      setAds(fallback);
    }
  };

  useEffect(() => {
    initGoogleAnalytics();
    loadAds();
    const handleSettingsChanged = () => {
      loadAds('preserve');
    };
    const handleFeedRefreshed = () => {
      loadAds('initial');
    };
    const handleChannelAdsUpdated = () => {
      loadAds('preserve');
    };
    const handleSetActiveSponsor = (e: any) => {
      if (e?.detail) {
        const custom = e.detail;
        setAds((prev) => [custom, ...prev.filter((a) => a.id !== custom.id)]);
        setCurrentIndex(0);
      }
    };
    const handleManualRotate = (e: any) => {
      const step = e?.detail?.step ?? 1;
      setCurrentIndex((prev) => Math.max(0, prev + step));
    };
    const handleGoAdFreeChanged = (e: any) => {
      if (typeof e?.detail === 'boolean') {
        setIsSessionAdFree(e.detail);
      } else {
        setIsSessionAdFree(getSessionGoAdFree());
      }
    };
    window.addEventListener('videx_sponsored_ad_settings_changed', handleSettingsChanged);
    window.addEventListener('videx_go_ad_free_changed', handleGoAdFreeChanged);
    window.addEventListener('videx_feed_refreshed', handleFeedRefreshed);
    window.addEventListener(CHANNEL_SPONSORED_ADS_EVENT, handleChannelAdsUpdated);
    window.addEventListener('videx_set_active_sponsor', handleSetActiveSponsor);
    window.addEventListener('videx_manual_ad_rotate', handleManualRotate);
    return () => {
      window.removeEventListener('videx_sponsored_ad_settings_changed', handleSettingsChanged);
      window.removeEventListener('videx_go_ad_free_changed', handleGoAdFreeChanged);
      window.removeEventListener('videx_feed_refreshed', handleFeedRefreshed);
      window.removeEventListener(CHANNEL_SPONSORED_ADS_EVENT, handleChannelAdsUpdated);
      window.removeEventListener('videx_set_active_sponsor', handleSetActiveSponsor);
      window.removeEventListener('videx_manual_ad_rotate', handleManualRotate);
    };
  }, [placement, autoRotateSeconds]);

  // Auto-rotation timer (only active in timed mode)
  useEffect(() => {
    if (activeRotationMode !== 'timed' || ads.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ads.length);
    }, activeRotationSecs * 1000);
    return () => clearInterval(interval);
  }, [ads.length, activeRotationSecs, activeRotationMode, isHovered]);

  const currentAd = useMemo(() => {
    if (ads.length === 0) return DEFAULT_BROADCAST_SPONSORS[0];
    return ads[currentIndex % ads.length] || DEFAULT_BROADCAST_SPONSORS[0];
  }, [ads, currentIndex]);

  const adTransparencyExplanation = useMemo(() => {
    const advertiserName = currentAd.advertiser || 'a verified Videx News partner';
    const categoryName = currentAd.category || 'Sponsored Content';
    const matchesPreferred =
      preferredCategory &&
      preferredCategory !== 'all' &&
      categoryName.toLowerCase() === preferredCategory.toLowerCase();

    if (matchesPreferred) {
      return `You are seeing this ad from ${advertiserName} because it matches your preferred sponsor topic (${preferredCategory}) and complies with your active ad filters.`;
    }
    return `You are seeing this ad from ${advertiserName} based on the current page context (${categoryName}) and general sponsorship rotation, with no blocked category or keyword conflicts.`;
  }, [currentAd.advertiser, currentAd.category, preferredCategory]);

  const handleNextAd = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % (ads.length || 1));
  };

  const handleRefreshAd = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setIsRefreshingAd(true);
    loadAds('advance');
    setTimeout(() => setIsRefreshingAd(false), 450);
  };

  const handlePrevAd = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + (ads.length || 1)) % (ads.length || 1));
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = currentAd.targetUrl || window.location.href;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDismissed(true);
    onClose?.();
  };

  const trackCurrentAdClick = (elementType: 'banner_image' | 'headline' | 'cta_button' | 'card') => {
    trackAdSpaceClick({
      adId: currentAd.id,
      adTitle: currentAd.title,
      advertiser: currentAd.advertiser,
      category: currentAd.category,
      placement,
      targetUrl: currentAd.targetUrl,
      elementType,
    });

    if (currentAd.id) {
      const storedChannelAd = getStoredChannelSponsoredAds().find((a) => a.id === currentAd.id);
      if (storedChannelAd) {
        updateChannelSponsoredAd(currentAd.id, { clicks: (storedChannelAd.clicks || 0) + 1 });
      }
    }
  };

  useEffect(() => {
    if (qrPulseTimerRef.current) {
      clearTimeout(qrPulseTimerRef.current);
      qrPulseTimerRef.current = null;
    }
    if (showQrCode) {
      setIsQrPulseActive(true);
      qrPulseTimerRef.current = setTimeout(() => {
        setIsQrPulseActive(false);
      }, 1800);
    } else {
      setIsQrPulseActive(false);
    }
    return () => {
      if (qrPulseTimerRef.current) clearTimeout(qrPulseTimerRef.current);
    };
  }, [showQrCode, currentAd.id, currentAd.targetUrl]);

  useEffect(() => {
    return () => {
      if (clickFeedbackTimerRef.current) clearTimeout(clickFeedbackTimerRef.current);
      if (gaLogTimerRef.current) clearTimeout(gaLogTimerRef.current);
      if (qrPulseTimerRef.current) clearTimeout(qrPulseTimerRef.current);
    };
  }, []);

  const triggerAdClickWithFeedback = (
    elementType: 'banner_image' | 'headline' | 'cta_button' | 'card'
  ) => {
    setIsClickAnimating(true);
    if (clickFeedbackTimerRef.current) clearTimeout(clickFeedbackTimerRef.current);
    if (gaLogTimerRef.current) clearTimeout(gaLogTimerRef.current);

    // Brief tactile feedback before logging the click event to Google Analytics
    gaLogTimerRef.current = setTimeout(() => {
      trackCurrentAdClick(elementType);
    }, 120);

    clickFeedbackTimerRef.current = setTimeout(() => {
      setIsClickAnimating(false);
    }, 340);
  };

  const handleVisit = (e: React.MouseEvent, elementType: 'banner_image' | 'headline' | 'cta_button' | 'card' = 'card') => {
    e.stopPropagation();
    triggerAdClickWithFeedback(elementType);
    const url = currentAd.targetUrl || 'https://videx.news';
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      // In sandbox fallback
    }
  };

  // If session Go Ad-Free is active, master toggle disabled, placement disabled, or all ads filtered
  if (isSessionAdFree || !isAdGloballyEnabled || !isPlacementPermitted || ads.length === 0) {
    return null;
  }

  if (isDismissed) {
    return (
      <div className={`p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between text-xs text-zinc-500 ${className}`}>
        <span className="flex items-center gap-1.5 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          Sponsored Ad hidden
        </span>
        <button
          onClick={() => setIsDismissed(false)}
          className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
        >
          Restore Ad
        </button>
      </div>
    );
  }

  // 0. MINI-WATCH PAGE MODE (Exclusively for PiP Mini Watch Player at top-right side)
  if (placement === 'mini-watch') {
    return (
      <div 
        id="mini-watch-top-right-sponsored-ad"
        onClick={(e) => {
          e.stopPropagation();
          handleVisit(e);
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`absolute top-11 right-2.5 z-30 max-w-[200px] sm:max-w-[240px] pointer-events-auto select-none rounded-xl bg-black/90 backdrop-blur-md border border-amber-500/50 shadow-2xl p-2 text-white transition-all duration-200 animate-in fade-in slide-in-from-top-1 hover:border-amber-400 group/miniad cursor-pointer ${className}`}
        title={`Sponsored by ${currentAd.advertiser || 'Partner'} · Click to visit website`}
      >
        <div className="flex items-center justify-between gap-1 mb-1">
          <div className="flex items-center gap-1 min-w-0">
            <span className="px-1.5 py-0.2 rounded text-[8px] font-black tracking-wider bg-amber-500 text-zinc-950 uppercase shadow-xs shrink-0">
              SPONSORED
            </span>
            <span className="text-[10px] font-bold text-zinc-200 truncate group-hover/miniad:text-amber-400 transition-colors">
              {currentAd.advertiser || 'Partner'}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={handleVisit}
              className="p-0.5 rounded text-zinc-400 hover:text-amber-400 transition-colors cursor-pointer"
              title="Visit Sponsor Site"
            >
              <ExternalLink className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="p-0.5 rounded text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
              title="Hide Sponsored Ad"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        <p className="text-[9.5px] text-zinc-300 line-clamp-1 mb-1.5 font-medium leading-tight">
          {currentAd.title || currentAd.description}
        </p>

        <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/10" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={handleVisit}
            className="flex-1 py-0.5 px-1.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-[9px] rounded-md shadow-2xs flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
          >
            <span>{currentAd.ctaText || 'Visit Sponsor'}</span>
            <ExternalLink className="w-2 h-2 shrink-0" />
          </button>
          {ads.length > 1 && (
            <button
              type="button"
              onClick={handleNextAd}
              className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
              title="Next Ad"
            >
              <RotateCw className="w-2 h-2" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // 1. IN-PLAYER OVERLAY MODE (Compact top-right banner overlay in VideoPlayer)
  if (placement === 'player-overlay') {
    return (
      <div 
        id="video-player-top-right-sponsored-ad"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`absolute top-4 sm:top-5 right-20 sm:right-28 z-30 max-w-[280px] sm:max-w-[340px] pointer-events-auto select-none rounded-xl bg-zinc-950/85 backdrop-blur-md border border-white/20 shadow-2xl p-2.5 text-white transition-all duration-300 animate-in fade-in slide-in-from-top-2 ${className}`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider bg-amber-500 text-zinc-950 uppercase shadow-xs">
              SPONSORED
            </span>
            <span className="text-[11px] font-bold text-zinc-200 truncate max-w-[130px] sm:max-w-[170px]">
              {currentAd.advertiser || 'Featured Partner'}
            </span>
          </div>

          <div className="flex items-center gap-1 relative">
            <div
              className="relative"
              onMouseEnter={() => setIsAdInfoOpen(true)}
              onMouseLeave={() => setIsAdInfoOpen(false)}
            >
              <button
                type="button"
                onFocus={() => setIsAdInfoOpen(true)}
                onBlur={() => setIsAdInfoOpen(false)}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer text-[10px] font-medium"
                aria-label="Ad Info"
                aria-expanded={isAdInfoOpen}
              >
                <Info className="w-3 h-3" />
                <span>Ad Info</span>
              </button>
              {isAdInfoOpen && (
                <div
                  role="tooltip"
                  className="absolute top-full right-0 mt-1.5 z-50 w-64 rounded-xl bg-zinc-950/95 border border-zinc-700/80 shadow-2xl p-3 text-left text-white pointer-events-none"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                      <Info className="w-3 h-3" />
                      Ad Info
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                      Transparency
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-200 leading-relaxed">
                    {adTransparencyExplanation}
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAdTipsOpen(true);
              }}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-white/10 text-amber-300 hover:text-amber-200 transition-colors cursor-pointer text-[10px] font-medium"
              title="Ad Tips & Privacy Controls"
              aria-label="Ad Tips"
            >
              <Lightbulb className="w-3 h-3" />
              <span>Ad Tips</span>
            </button>
            <button
              onClick={handleDismiss}
              className="p-1 rounded-md hover:bg-white/10 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
              title="Close sponsored ad"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-zinc-300 font-medium line-clamp-1 mb-2">
          {currentAd.title || currentAd.description}
        </p>

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={handleVisit}
            className="flex-1 py-1 px-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-[11px] rounded-lg shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
          >
            <span>{currentAd.ctaText || 'Visit Sponsor'}</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </button>

          {ads.length > 1 && (
            <div className="flex items-center gap-0.5">
              <button
                onClick={handlePrevAd}
                className="p-1 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
                title="Previous sponsor"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <button
                onClick={handleNextAd}
                className="p-1 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
                title="Next sponsor"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
        <AdTipsModal isOpen={isAdTipsOpen} onClose={() => setIsAdTipsOpen(false)} />
      </div>
    );
  }

  // 2. HEADER BADGE MODE (Mini sponsored trigger on the top right header)
  if ((placement as any) === 'header-badge') {
    return (
      <div 
        id="header-top-right-sponsored-badge"
        onClick={handleVisit}
        className={`hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 text-zinc-800 dark:text-zinc-200 hover:border-amber-500/60 transition-all cursor-pointer group shadow-2xs ${className}`}
        title={`Sponsored by ${currentAd.advertiser || 'Partner'} · Click to visit`}
      >
        <span className="px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider bg-amber-500 text-zinc-950 uppercase shrink-0">
          SPONSOR
        </span>
        <span className="text-xs font-bold truncate max-w-[140px] group-hover:text-amber-500 transition-colors">
          {currentAd.advertiser || 'Featured Partner'}
        </span>
        <ExternalLink className="w-3 h-3 text-amber-500 shrink-0 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
      </div>
    );
  }

  // 3. FIXED FLOATING MODE (Pinned to the top right of the viewport)
  if (placement === 'fixed-floating') {
    return (
      <aside 
        id="fixed-top-right-sponsored-ad-widget"
        aria-label="Sponsored advertisement"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed top-20 right-4 z-40 w-72 sm:w-80 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/90 dark:border-zinc-700/80 shadow-[0_12px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)] p-3 transition-all duration-300 animate-in fade-in slide-in-from-right-4 ${className}`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider bg-amber-500 text-zinc-950 uppercase shadow-2xs">
              SPONSORED
            </span>
            <span className="text-[11px] font-black text-zinc-800 dark:text-zinc-200 truncate max-w-[130px]">
              {currentAd.advertiser || 'Official Partner'}
            </span>
          </div>

          <div className="flex items-center gap-1 relative">
            <div
              className="relative"
              onMouseEnter={() => setIsAdInfoOpen(true)}
              onMouseLeave={() => setIsAdInfoOpen(false)}
            >
              <button
                type="button"
                onFocus={() => setIsAdInfoOpen(true)}
                onBlur={() => setIsAdInfoOpen(false)}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer text-[10px] font-medium transition-colors"
                aria-label="Ad Info"
                aria-expanded={isAdInfoOpen}
              >
                <Info className="w-3 h-3" />
                <span>Ad Info</span>
              </button>
              {isAdInfoOpen && (
                <div
                  role="tooltip"
                  className="absolute top-full right-0 mt-1.5 z-50 w-64 rounded-xl bg-zinc-900 dark:bg-zinc-950 border border-zinc-700/80 shadow-2xl p-3 text-left text-white pointer-events-none"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                      <Info className="w-3 h-3" />
                      Ad Info
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                      Transparency
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-200 leading-relaxed">
                    {adTransparencyExplanation}
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAdTipsOpen(true);
              }}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-amber-600 dark:text-amber-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer text-[10px] font-medium transition-colors"
              title="Ad Tips & Privacy Controls"
              aria-label="Ad Tips"
            >
              <Lightbulb className="w-3 h-3" />
              <span>Ad Tips</span>
            </button>
            <button
              onClick={handleDismiss}
              className="p-1 rounded-md text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              title="Close ad"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Thumbnail Visual */}
        {currentAd.mediaUrl && (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-2 bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800 shadow-inner group/media">
            <img 
              src={currentAd.mediaUrl} 
              alt={currentAd.title || 'Sponsored Campaign'} 
              className="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-500"
            />
            {currentAd.overlayText && (
              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                  {currentAd.overlayText}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Ad Title & Body */}
        <h4 className="font-extrabold text-xs sm:text-[13px] text-zinc-900 dark:text-white leading-snug line-clamp-2 mb-1">
          {currentAd.title}
        </h4>
        <p className="text-[11px] text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-2 mb-3">
          {currentAd.description}
        </p>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleVisit}
            className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <span>{currentAd.ctaText || 'Learn More'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopyLink}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
            title="Copy ad link"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          </button>
        </div>
        <AdTipsModal isOpen={isAdTipsOpen} onClose={() => setIsAdTipsOpen(false)} />
      </aside>
    );
  }

  // 4. DEFAULT: SIDEBAR MODE (Placed at the top-right column in WatchPage)
  return (
    <aside
      id="watch-page-top-right-sponsored-ad-card"
      aria-label="Sponsored advertisement"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => triggerAdClickWithFeedback('card')}
      className={`w-full rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs p-3 transition-all duration-300 ease-out relative group cursor-pointer ${
        isClickAnimating
          ? 'scale-[1.025] border-amber-400/80 dark:border-amber-400/60 ring-2 ring-amber-400/70 dark:ring-amber-400/50 shadow-md animate-pulse'
          : 'scale-100 hover:scale-[1.015] hover:border-amber-400/60 dark:hover:border-amber-500/50 hover:ring-2 hover:ring-amber-400/25 dark:hover:ring-amber-400/20 hover:shadow-[0_6px_20px_-4px_rgba(245,158,11,0.22)] dark:hover:shadow-[0_6px_24px_-4px_rgba(245,158,11,0.18)]'
      } ${className}`}
    >
      {/* Minimal Header Row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 shrink-0">
            Sponsored
          </span>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {currentAd.advertiser || 'Featured Partner'}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <div
            className="relative"
            onMouseEnter={() => setIsAdInfoOpen(true)}
            onMouseLeave={() => setIsAdInfoOpen(false)}
          >
            <button
              type="button"
              id="btn-adspace-ad-info"
              onFocus={() => setIsAdInfoOpen(true)}
              onBlur={() => setIsAdInfoOpen(false)}
              className={`flex items-center gap-1 px-1.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                isAdInfoOpen
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
              aria-label="Ad Info — Why am I seeing this ad?"
              aria-describedby={isAdInfoOpen ? 'adspace-ad-info-tooltip' : undefined}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Ad Info</span>
            </button>

            {isAdInfoOpen && (
              <div
                id="adspace-ad-info-tooltip"
                role="tooltip"
                className="absolute top-full right-0 mt-1.5 z-50 w-64 sm:w-72 rounded-xl bg-zinc-900 dark:bg-zinc-950 border border-zinc-700/80 shadow-xl p-3 text-left text-white pointer-events-none animate-in fade-in duration-150"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Ad Info · Why This Ad?
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                    Transparency
                  </span>
                </div>
                <p className="text-[11px] text-zinc-200 leading-relaxed">
                  {adTransparencyExplanation}
                </p>
                <p className="text-[10px] text-zinc-400 mt-2 pt-1.5 border-t border-zinc-800">
                  Paid sponsorship by {currentAd.advertiser || 'Partner'} · Customize in Sponsored Ad Settings.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            id="btn-adspace-ad-tips"
            onClick={() => setIsAdTipsOpen(true)}
            className="flex items-center gap-1 px-1.5 py-1 rounded-md text-[11px] font-medium text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
            title="Ad Tips & Privacy Controls"
            aria-label="Ad Tips"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Ad Tips</span>
          </button>

          <button
            type="button"
            id="btn-adspace-qr-toggle"
            onClick={() => setShowQrCode((prev) => !prev)}
            className={`p-1 rounded-md transition-colors cursor-pointer ${
              showQrCode
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
            title={showQrCode ? 'Show ad preview' : 'Scan QR code on mobile'}
            aria-label={showQrCode ? 'Show ad preview' : 'Show QR code'}
            aria-pressed={showQrCode}
          >
            <QrCode className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            id="btn-adspace-refresh-ad"
            onClick={handleRefreshAd}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Refresh ad"
            aria-label="Refresh ad"
          >
            <RotateCw className={`w-3.5 h-3.5 transition-transform duration-300 ${isRefreshingAd ? 'animate-spin text-zinc-700 dark:text-zinc-200' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Hide ad"
            aria-label="Hide ad"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* QR Code View or Clean Media Image */}
      {showQrCode ? (
        <div
          id="adspace-qr-code-panel"
          onClick={(e) => e.stopPropagation()}
          className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200/80 dark:border-zinc-700/70 p-3 mb-2.5 flex items-center justify-center gap-3 cursor-default relative"
        >
          <div
            className={`p-2 rounded-lg bg-white border transition-all duration-300 shrink-0 ${
              isQrPulseActive
                ? 'animate-pulse border-amber-400 ring-2 ring-amber-400/60 shadow-[0_0_16px_rgba(245,158,11,0.28)] scale-[1.03]'
                : 'border-zinc-200 shadow-xs scale-100'
            }`}
          >
            <QRCodeSVG
              value={currentAd.targetUrl || 'https://videx.news'}
              size={112}
              level="M"
              bgColor="#ffffff"
              fgColor="#09090b"
              marginSize={1}
              title={`QR code for ${currentAd.targetUrl || 'https://videx.news'}`}
            />
          </div>

          {/* Floating Text Label beside QR Code */}
          <div
            id="adspace-qr-floating-label"
            className={`relative px-2.5 py-2 rounded-lg bg-white/95 dark:bg-zinc-900/95 border border-amber-300/70 dark:border-amber-500/40 backdrop-blur-xs max-w-[155px] text-left transition-all duration-300 ${
              isQrPulseActive
                ? 'animate-pulse ring-2 ring-amber-400/40 shadow-md -translate-y-0.5'
                : 'shadow-sm translate-y-0'
            }`}
          >
            <p className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-100 leading-snug">
              Scan QR for full experience
            </p>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-400 truncate mt-1">
              {currentAd.targetUrl || 'https://videx.news'}
            </p>
          </div>
        </div>
      ) : (
        currentAd.mediaUrl && (
          <a
            href={currentAd.targetUrl || 'https://videx.news'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              triggerAdClickWithFeedback('banner_image');
            }}
            className="block w-full aspect-[16/9] rounded-lg overflow-hidden mb-2.5 bg-zinc-100 dark:bg-zinc-800 cursor-pointer group/banner"
          >
            <img
              src={currentAd.mediaUrl}
              alt={currentAd.title || 'Sponsored advertisement'}
              className="w-full h-full object-cover group-hover/banner:scale-[1.02] transition-transform duration-300"
            />
          </a>
        )
      )}

      {/* Concise Headline & Description */}
      <div className="space-y-1 mb-2.5">
        <a
          href={currentAd.targetUrl || 'https://videx.news'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            triggerAdClickWithFeedback('headline');
          }}
          className="block font-semibold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          {currentAd.title}
        </a>
        {currentAd.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
            {currentAd.description}
          </p>
        )}
      </div>

      {/* Single Primary CTA */}
      <a
        href={currentAd.targetUrl || 'https://videx.news'}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          e.stopPropagation();
          triggerAdClickWithFeedback('cta_button');
        }}
        className="w-full py-2 px-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99] transition-all"
      >
        <span>{currentAd.ctaText || 'Visit Sponsor'}</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>

      <AdTipsModal isOpen={isAdTipsOpen} onClose={() => setIsAdTipsOpen(false)} />
    </aside>
  );
};
