import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  PictureInPicture2,
  Settings,
  Subtitles,
  RotateCcw,
  FastForward,
  Check,
  Flag,
  X,
  BarChart3,
  TrendingUp,
  Activity,
  Clock,
  Calendar,
  Repeat,
  Camera,
  Newspaper,
  ChevronDown,
  Radio,
  Layers,
  Copy,
  Move,
  Maximize2,
  Minimize2,
  Plus,
  Upload,
  Image as ImageIcon,
  Trash2,
  MapPin,
  Sparkles,
  CloudLightning,
  AlertTriangle,
  Link,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { getVideoFilterCss } from '../utils/videoFilterUtils';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
  Legend,
} from 'recharts';
import { SUBTITLE_LANGUAGES } from '../data/languages';

import { formatVideoDate, parseDateOrRelative, getVideoTimestamp } from '../utils/dateUtils';
import { BREAKING_NEWS_ITEMS } from '../data/mockData';
import { OverlayVideoFrameConfig, LocalAd, ContextualTag, Chapter } from '../types';
import { ContextualTagsOverlay } from './ContextualTagsOverlay';
import { getStoredGlobalSettings } from './admin/AdminSettingsTab';
import { removeBreakingNewsPrefixSymbols, extractSubheadingPrefixAndTitle, formatViewCount, getTextColorForBg } from '../utils/formatUtils';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { ReportModal } from './ReportModal';
import { VideoInsightsPanel } from './VideoInsightsPanel';
import { shareNewsStory } from '../utils/shareUtils';

interface VideoScrubberProps {
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  formatTime: (seconds: number) => string;
  chapters?: Chapter[];
  videoUrl?: string;
  posterUrl?: string;
  uploadedAt?: string;
  uploadTimestamp?: number;
  video?: any;
}

const VideoScrubber: React.FC<VideoScrubberProps> = ({
  currentTime,
  duration,
  onSeek,
  formatTime,
  chapters = [],
  videoUrl,
  posterUrl,
  uploadedAt,
  uploadTimestamp,
  video,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const scrubberRef = useRef<HTMLDivElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const calculateTime = (clientX: number) => {
    if (!scrubberRef.current) return 0;
    const rect = scrubberRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    return (x / rect.width) * duration;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    if (scrubberRef.current) {
      const rect = scrubberRef.current.getBoundingClientRect();
      setHoverX(Math.max(0, Math.min(e.clientX - rect.left, rect.width)));
    }
    onSeek(calculateTime(e.clientX));
  };

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (isDragging) {
      if (scrubberRef.current) {
        const rect = scrubberRef.current.getBoundingClientRect();
        setHoverX(Math.max(0, Math.min(e.clientX - rect.left, rect.width)));
      }
      onSeek(calculateTime(e.clientX));
    }
  }, [isDragging, duration, onSeek]);

  const handleMouseUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const hoverPercent = hoverX !== null && scrubberRef.current && scrubberRef.current.offsetWidth > 0 
    ? (hoverX / scrubberRef.current.offsetWidth) * 100 
    : 0;
  const hoverTime = hoverX !== null && scrubberRef.current && scrubberRef.current.offsetWidth > 0 
    ? (hoverX / scrubberRef.current.offsetWidth) * duration 
    : 0;

  // Sync preview video frame with hoverTime
  useEffect(() => {
    if (previewVideoRef.current && Number.isFinite(hoverTime)) {
      const vid = previewVideoRef.current;
      const targetTime = Math.max(0, Math.min(hoverTime, duration || 0));
      if (vid.readyState >= 1) {
        vid.currentTime = targetTime;
      } else {
        const handleLoaded = () => {
          vid.currentTime = targetTime;
        };
        vid.addEventListener('loadedmetadata', handleLoaded, { once: true });
        return () => vid.removeEventListener('loadedmetadata', handleLoaded);
      }
    }
  }, [hoverTime, duration]);

  const currentHoverChapter = React.useMemo(() => {
    if (!chapters || chapters.length === 0) return null;
    const sorted = [...chapters].sort((a, b) => b.seconds - a.seconds);
    return sorted.find(c => hoverTime >= c.seconds);
  }, [chapters, hoverTime]);

  // Calculate the floating video timestamp at the hovered position using the existing getVideoTimestamp utility
  const hoveredTimestampMs = React.useMemo(() => {
    return getVideoTimestamp(video || { uploadTimestamp, uploadedAt }, hoverTime);
  }, [video, uploadTimestamp, uploadedAt, hoverTime]);

  // Geometry calculations for preview card and pointer arrow
  const previewBoxWidth = 180; // px
  const halfBox = previewBoxWidth / 2;
  const scrubberWidth = scrubberRef.current?.offsetWidth || 0;

  const clampedCenter = React.useMemo(() => {
    if (hoverX === null) return 0;
    if (scrubberWidth <= 0) return hoverX;
    return Math.max(halfBox + 8, Math.min(hoverX, scrubberWidth - halfBox - 8));
  }, [hoverX, scrubberWidth, halfBox]);

  const arrowOffset = React.useMemo(() => {
    if (hoverX === null) return 0;
    const raw = hoverX - clampedCenter;
    return Math.max(-halfBox + 16, Math.min(raw, halfBox - 16));
  }, [hoverX, clampedCenter, halfBox]);

  return (
    <div 
      ref={scrubberRef}
      role="slider"
      tabIndex={0}
      aria-label="Video seek progress bar"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration) || 100}
      aria-valuenow={Math.round(currentTime)}
      aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          onSeek(Math.max(0, currentTime - 5));
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          onSeek(Math.min(duration, currentTime + 5));
        } else if (e.key === 'Home') {
          e.preventDefault();
          onSeek(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          onSeek(duration);
        }
      }}
      className="relative h-2 sm:h-2.5 w-full bg-white/25 rounded-full cursor-pointer group/scrubber transition-all hover:h-3 sm:hover:h-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      onMouseDown={handleMouseDown}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setHoverX(e.clientX - rect.left);
      }}
      onMouseLeave={() => setHoverX(null)}
    >
      {/* Hover preview line */}
      {hoverX !== null && (
        <div 
          className="absolute top-0 bottom-0 bg-white/15 rounded-full pointer-events-none"
          style={{ width: `${hoverPercent}%` }}
        />
      )}

      {/* Progress line */}
      <motion.div 
        className="absolute top-0 bottom-0 bg-red-600 rounded-full shadow-[0_0_12px_rgba(220,38,38,0.6)]"
        style={{ width: `${progressPercent}%` }}
        transition={{ type: 'spring', bounce: 0, duration: 0.1 }}
      />

      {/* Chapter Markers */}
      {duration > 0 && chapters && chapters.length > 0 && chapters.map((chapter, idx) => {
        const chapterPercent = (chapter.seconds / duration) * 100;
        if (chapterPercent <= 0 || chapterPercent >= 100) return null;
        return (
          <div 
            key={`marker-${idx}`}
            className="absolute top-0 bottom-0 w-0.5 bg-zinc-950/40 z-10 pointer-events-none"
            style={{ left: `${chapterPercent}%` }}
          />
        );
      })}

      {/* Scrubber Knob */}
      <motion.div 
        className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-white rounded-full border-2 border-red-600 shadow-xl opacity-0 group-hover/scrubber:opacity-100 group-focus-visible/scrubber:opacity-100 transition-opacity pointer-events-none"
        style={{ left: `${progressPercent}%`, x: '-50%' }}
        transition={{ type: 'spring', bounce: 0, duration: 0.1 }}
      />

      {/* Video Frame Preview Window on Hover */}
      {hoverX !== null && (
        <div 
          className="absolute z-50 pointer-events-none flex flex-col items-center select-none"
          style={{ 
            left: `${clampedCenter}px`, 
            transform: 'translateX(-50%)',
            bottom: 'calc(100% + 14px)'
          }}
        >
          {/* Preview Window Box */}
          <div className="w-44 sm:w-48 bg-zinc-950 rounded-xl overflow-hidden border-2 border-white/60 shadow-[0_16px_36px_rgba(0,0,0,0.95)] ring-1 ring-black/80 flex flex-col">
            {/* Aspect-Video Screen Preview */}
            <div className="relative w-full aspect-video bg-zinc-900 overflow-hidden">
              {/* Fallback image / poster */}
              <img 
                src={getVideoThumbnail(posterUrl)} 
                onError={handleThumbnailError}
                alt="Video frame preview" 
                className="absolute inset-0 w-full h-full object-cover select-none"
                loading="eager"
              />

              {/* Seeking preview video frame */}
              {videoUrl && (
                <video
                  ref={previewVideoRef}
                  src={videoUrl}
                  muted
                  playsInline
                  preload="auto"
                  className="absolute inset-0 w-full h-full object-cover select-none"
                />
              )}

              {/* Gradient overlay for bottom legibility */}
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

            </div>
          </div>

          {/* Downward pointing arrow indicator */}
          <div 
            className="w-0 h-0 border-x-[6px] border-x-transparent border-t-[7px] border-t-zinc-950 -mt-[1px] drop-shadow-md"
            style={{
              transform: `translateX(${arrowOffset}px)`
            }}
          />
        </div>
      )}
    </div>
  );
};



const TICKER_ITEM_COLORS = [
  'text-amber-300',   // Vivid Warm Gold
  'text-cyan-300',    // Electric Sky Blue
  'text-emerald-300', // Bright Neon Emerald
  'text-yellow-300',  // Radiant Gold Yellow
  'text-rose-400',     // Coral Rose Pink
  'text-sky-300',      // Ice Sky Blue
  'text-orange-400',  // High-Impact Vivid Orange
  'text-fuchsia-300', // Electric Fuchsia
  'text-teal-300',     // Bright Turquoise Teal
  'text-lime-300',     // Electric Lime Green
  'text-purple-300',   // Vivid Purple
  'text-red-400',      // Bright Sunset Red
];

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  posterUrl?: string;
  autoPlay?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number, duration?: number) => void;
  initialTime?: number;
  seekToTime?: { seconds: number; timestamp: number } | number | null;
  channelName?: string;
  userName?: string;
  userAvatar?: string;
  uploadedAt?: string;
  uploadTimestamp?: number;
  video?: any;
  category?: string;
  isChannelVideo?: boolean;
  forcedAdSlot?: 'preroll' | 'midroll';
  onSnapshot?: (dataUrl: string, timestampSeconds: number) => void;
  onAutoPlayChange?: (enabled: boolean) => void;
  tickerSpeed?: number;
  tickerNewsItems?: any[];
  videoId?: string;
  overlayFrames?: OverlayVideoFrameConfig[];
  contextualTags?: ContextualTag[];
  subtitlesEnabled?: boolean;
  initialLoop?: boolean;
  likes?: number;
  dislikes?: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  onToggleLike?: () => void;
  onToggleDislike?: () => void;
  chapters?: Chapter[];
  watchTimeHours?: number;
  completionRate?: number;
  viewsCount?: number;
}


export const VideoPlayer: React.FC<VideoPlayerProps> = React.memo(({
  videoUrl,
  title,
  posterUrl,
  autoPlay = false,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  initialTime = 0,
  seekToTime,
  channelName,
  userName,
  userAvatar,
  uploadedAt,
  uploadTimestamp,
  video,
  category,
  onSnapshot,
  onAutoPlayChange,
  tickerSpeed = 95,
  tickerNewsItems,
  videoId,
  overlayFrames,
  contextualTags,
  subtitlesEnabled,
  initialLoop = false,
  likes,
  dislikes,
  isLiked = false,
  isDisliked = false,
  onToggleLike,
  onToggleDislike,
  chapters = [],
  watchTimeHours,
  completionRate,
  viewsCount,
}) => {

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [customSlotsHeadlines, setCustomSlotsHeadlines] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_header_ticker_slots_100');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .map((s: any) => (typeof s === 'string' ? s : s?.text || ''))
            .filter((t: string) => t.trim().length > 0);
        }
      }
    } catch (e) {
      console.warn('Notice reading 100 news slots for video ticker:', e);
    }
    return [];
  });

  useEffect(() => {
    const handleTickerUpdate = (e: Event) => {
      const customEvt = e as CustomEvent;
      if (customEvt.detail && Array.isArray(customEvt.detail.items)) {
        setCustomSlotsHeadlines(
          customEvt.detail.items.filter((t: string) => typeof t === 'string' && t.trim().length > 0)
        );
      } else {
        try {
          const saved = localStorage.getItem('videx_header_ticker_slots_100');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
              setCustomSlotsHeadlines(
                parsed
                  .map((s: any) => (typeof s === 'string' ? s : s?.text || ''))
                  .filter((t: string) => t.trim().length > 0)
              );
            }
          }
        } catch {}
      }
    };

    window.addEventListener('videx_header_ticker_updated', handleTickerUpdate);
    return () => {
      window.removeEventListener('videx_header_ticker_updated', handleTickerUpdate);
    };
  }, []);

  // Helper to strictly ensure background colors exclude White and Black (fallback to solid yellow #FACC15)
  const isWhiteOrBlackBg = (hex?: string | null): boolean => {
    if (!hex) return true;
    const h = hex.trim().toLowerCase();
    return (
      h === '#ffffff' ||
      h === '#fff' ||
      h === 'white' ||
      h === '#000000' ||
      h === '#000' ||
      h === 'black' ||
      h === '#09090b' ||
      h === '#0a0a0a' ||
      h === '#111827' ||
      h === '#18181b'
    );
  };

  const sanitizeTickerBgColor = (hex?: string | null): string => {
    if (!hex || isWhiteOrBlackBg(hex)) {
      return '#FACC15'; // Default solid non-white/black color
    }
    return hex;
  };

  const sanitizeTickerTextColor = (textColor?: string | null, bgColor?: string | null): string => {
    if (textColor) {
      const t = textColor.trim().toLowerCase();
      if (t === '#ffffff' || t === '#fff' || t === 'white') return '#FFFFFF';
      if (t === '#000000' || t === '#000' || t === 'black') return '#000000';
    }
    return getTextColorForBg(bgColor || undefined);
  };

  // 50 Main News Slots State & Rotation for headline banner
  const parseMainNewsSlots = () => {
    try {
      const saved = localStorage.getItem('videx_main_news_slots_50');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter((s: any) => typeof s === 'object' ? s.isActive !== false && s.text?.trim() : Boolean(s))
            .map((s: any) => {
              const text = typeof s === 'string' ? s : s?.text || '';
              const rawBg = typeof s === 'object' ? s?.bgColor : undefined;
              const bg = rawBg ? sanitizeTickerBgColor(rawBg) : undefined;
              const rawTxt = typeof s === 'object' ? s?.textColor : undefined;
              const txt = rawTxt ? sanitizeTickerTextColor(rawTxt, bg) : undefined;
              return {
                text,
                bgColor: bg,
                textColor: txt,
              };
            })
            .filter((item: { text: string }) => item.text.trim().length > 0);
        }
      }
    } catch {}
    return [];
  };

  const [mainNewsSlotsItems, setMainNewsSlotsItems] = useState<{ text: string; bgColor?: string; textColor?: string }[]>(parseMainNewsSlots);

  const [activeMainNewsIndex, setActiveMainNewsIndex] = useState<number>(0);

  // Custom styling for News Ticker slots ticker (Background colour, Text colour, Font)
  const [mainNewsBgColor, setMainNewsBgColor] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('videx_main_news_bg_color');
      return sanitizeTickerBgColor(stored);
    } catch {
      return '#FACC15';
    }
  });

  const [mainNewsTextColor, setMainNewsTextColor] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('videx_main_news_text_color');
      const storedBg = localStorage.getItem('videx_main_news_bg_color');
      return sanitizeTickerTextColor(stored, sanitizeTickerBgColor(storedBg));
    } catch {
      return '#000000';
    }
  });

  const [mainNewsFont, setMainNewsFont] = useState<string>(() => {
    try {
      return localStorage.getItem('videx_main_news_font') || 'Ramaraja';
    } catch {
      return 'Ramaraja';
    }
  });

  useEffect(() => {
    const handleMainNewsUpdate = (e: Event) => {
      const customEvt = e as CustomEvent;
      if (customEvt.detail && Array.isArray(customEvt.detail.slots)) {
        setMainNewsSlotsItems(
          customEvt.detail.slots
            .filter((s: any) => s.isActive !== false && s.text?.trim())
            .map((s: any) => {
              const bg = sanitizeTickerBgColor(s.bgColor);
              const txt = sanitizeTickerTextColor(s.textColor, bg);
              return {
                text: s.text,
                bgColor: bg,
                textColor: txt,
              };
            })
        );
      } else if (customEvt.detail && Array.isArray(customEvt.detail.items)) {
        setMainNewsSlotsItems(
          customEvt.detail.items
            .filter((t: string) => typeof t === 'string' && t.trim().length > 0)
            .map((t: string) => ({ text: t }))
        );
      } else {
        setMainNewsSlotsItems(parseMainNewsSlots());
      }

      if (customEvt.detail) {
        if (customEvt.detail.bgColor) setMainNewsBgColor(sanitizeTickerBgColor(customEvt.detail.bgColor));
        if (customEvt.detail.textColor) setMainNewsTextColor(sanitizeTickerTextColor(customEvt.detail.textColor, customEvt.detail.bgColor));
        if (customEvt.detail.font) setMainNewsFont(customEvt.detail.font);
      }
    };

    const handleStyleUpdate = (e: Event) => {
      const customEvt = e as CustomEvent;
      if (customEvt?.detail) {
        if (customEvt.detail.bgColor) setMainNewsBgColor(sanitizeTickerBgColor(customEvt.detail.bgColor));
        if (customEvt.detail.textColor) setMainNewsTextColor(sanitizeTickerTextColor(customEvt.detail.textColor, customEvt.detail.bgColor));
        if (customEvt.detail.font) setMainNewsFont(customEvt.detail.font);
      }
    };

    const handleStorageChange = () => {
      try {
        setMainNewsSlotsItems(parseMainNewsSlots());
        const bg = sanitizeTickerBgColor(localStorage.getItem('videx_main_news_bg_color') || undefined);
        setMainNewsBgColor(bg);
        const txt = sanitizeTickerTextColor(localStorage.getItem('videx_main_news_text_color') || undefined, bg);
        setMainNewsTextColor(txt);
        setMainNewsFont(localStorage.getItem('videx_main_news_font') || 'Ramaraja');
      } catch {}
    };

    window.addEventListener('videx_main_news_slots_updated', handleMainNewsUpdate);
    window.addEventListener('videx_main_news_style_updated', handleStyleUpdate);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('videx_main_news_slots_updated', handleMainNewsUpdate);
      window.removeEventListener('videx_main_news_style_updated', handleStyleUpdate);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // News ticker speed control (each news ticker item scrolling time is 10s to 20s)
  const [newsTickerSpeed, setNewsTickerSpeed] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('videx_news_ticker_speed');
      if (saved) {
        const val = parseInt(saved, 10);
        if (!isNaN(val) && val >= 15 && val <= 20) return val;
      }
    } catch {}
    return 15; // Default 15 seconds per news ticker item
  });

  const [isTickerPaused, setIsTickerPaused] = useState<boolean>(false);
  const [tickerScrollCycle, setTickerScrollCycle] = useState<number>(0);
  const [showTickerSpeedMenu, setShowTickerSpeedMenu] = useState<boolean>(false);

  useEffect(() => {
    const handleSpeedUpdate = (e: Event) => {
      const customEvt = e as CustomEvent;
      if (customEvt?.detail && typeof customEvt.detail.speed === 'number') {
        setNewsTickerSpeed(customEvt.detail.speed);
      }
    };
    window.addEventListener('videx_news_ticker_speed_updated', handleSpeedUpdate);
    return () => window.removeEventListener('videx_news_ticker_speed_updated', handleSpeedUpdate);
  }, []);

  const handleTickerItemAnimationEnd = () => {
    // Start next ticker item after completion of full scrolling text (5 seconds per item)
    setTickerScrollCycle((c) => c + 1);
    setActiveMainNewsIndex((prev) => {
      const total = mainNewsSlotsItems && mainNewsSlotsItems.length > 0 ? mainNewsSlotsItems.length : 1;
      return (prev + 1) % total;
    });
  };

  const activeMainNewsSlot = mainNewsSlotsItems && mainNewsSlotsItems.length > 0
    ? mainNewsSlotsItems[activeMainNewsIndex % mainNewsSlotsItems.length]
    : null;

  const activeMainNewsHeadline = activeMainNewsSlot?.text || '';
  const rawBg = activeMainNewsSlot?.bgColor || mainNewsBgColor;
  const activeSlotBgColor = sanitizeTickerBgColor(rawBg);
  const activeSlotTextColor = sanitizeTickerTextColor(activeMainNewsSlot?.textColor, activeSlotBgColor);

  // Generate video-specific news items so each video's ticker is distinct, personalized, and relevant
  const videoTickerItems = useMemo(() => {
    if (customSlotsHeadlines && customSlotsHeadlines.length > 0) {
      return customSlotsHeadlines.map((text, idx) => ({
        id: `slot-${idx + 1}-${videoId || 'vid'}`,
        headline: text,
        category: category || 'News',
        timestamp: '',
        urgency: 'trending' as const,
      }));
    }

    const basePool = tickerNewsItems && tickerNewsItems.length > 0 ? tickerNewsItems : BREAKING_NEWS_ITEMS;
    const cat = (category || '').trim().toLowerCase();

    // 1. Primary Breaking Bulletin tailored to this exact video's title, channel, and category
    const videoLead = {
      id: `video-break-${videoId || 'v'}-${title.slice(0, 15)}`,
      headline: `BREAKING: ${title} — Live reporting by ${channelName || 'Videx News'}`,
      category: category || channelName || userName || 'News',
      timestamp: '',
      urgency: 'critical' as const,
    };

    // 2. Pre-curated high-impact category bulletins so every topic has rich, fresh reporting
    const categoryHeadlines: Record<string, string[]> = {
      tech: [
        "Quantum computing systems achieve unprecedented room-temperature processing stability",
        "Global alliance ratifies new ethical safety standards for generative intelligence",
        "Autonomous commercial flight system completes historic 3,000-mile transcontinental test"
      ],
      technology: [
        "Quantum computing systems achieve unprecedented room-temperature processing stability",
        "Global alliance ratifies new ethical safety standards for generative intelligence",
        "Autonomous commercial flight system completes historic 3,000-mile transcontinental test"
      ],
      politics: [
        "Parliament passes historic bipartisan digital economy and privacy protection framework",
        "International diplomatic forum drafts multilateral clean energy security treaty",
        "Civic council expands open governance transparency initiative across state municipalities"
      ],
      government: [
        "Public administration council launches streamlined digital services portal nationwide",
        "Infrastructure development authority initiates high-speed interstate rail modernization"
      ],
      sports: [
        "International Championship roster locked with 32 elite national squads advancing",
        "Stoppage-time wonder goal seals thrilling late comeback in front of packed stadium",
        "Athletics federation ratifies sensational world-record breakthrough in track decathlon"
      ],
      finance: [
        "Global equity indices advance as long-term sovereign bond yields stabilize",
        "Green manufacturing startup sector reaches record $14B in private equity backing",
        "Central financial authority outlines streamlined micro-lending protocols for small businesses"
      ],
      business: [
        "International logistics corridor lowers cross-border transit times by 35 percent",
        "Corporate sustainability audit highlights 45 percent reduction in industrial supply emissions"
      ],
      science: [
        "James Webb Space Telescope detects organic water vapor signatures in circumstellar habitable zone",
        "Experimental fusion test reactor sustains net-positive power output for record 340 seconds",
        "Marine biology researchers document 18 previously undiscovered deep-sea abyssal organisms"
      ],
      health: [
        "Next-generation universal viral vaccine trial exhibits 93% cross-variant therapeutic protection",
        "Medical technology pioneers non-invasive early screening for cardiac health markers",
        "World health taskforce reports steep multi-region drop in seasonal infectious transmissions"
      ],
      environment: [
        "Global environmental trust secures restoration agreement for 1,400 sq km of mangrove biospheres",
        "Renewable wind and solar installations fulfill over 55 percent of national grid demand for consecutive month",
        "Community reforestation initiative celebrates planting of 120 million native seedlings"
      ],
      agriculture: [
        "Drought-resistant climate-adapted cereal strains authorized for regional distribution",
        "Precision smart satellite soil sensing network deployed for over 100,000 cooperative farmers",
        "Direct-from-farm cold storage transit pipeline drastically lowers post-harvest losses"
      ],
      weather: [
        "Meteorological observatory predicts optimal monsoon rainfall distribution across fertile river basins",
        "Coastal satellite radar monitoring confirms favorable calm sea conditions for maritime routes"
      ],
      entertainment: [
        "International film academy honors independent grassroots cultural storytelling achievements",
        "Cross-genre worldwide music festival unites 50 international recording ensembles"
      ],
      culture: [
        "UNESCO inscribes three ancient civilizational monuments onto international heritage register",
        "State artisan council announces direct grants for master traditional weavers and craftsmen"
      ],
      education: [
        "National digital literacy campaign inaugurates high-speed learning hubs in 10,000 rural schools",
        "Higher education ministry approves cutting-edge interdisciplinary curriculum in sustainable sciences"
      ]
    };

    const matchedCatKey = Object.keys(categoryHeadlines).find(k => cat.includes(k));
    const dynamicCategoryItems = matchedCatKey 
      ? categoryHeadlines[matchedCatKey].map((hl, idx) => ({
          id: `dyn-cat-${idx}-${videoId || 'vid'}`,
          headline: hl,
          category: category || 'Special',
          timestamp: `${(idx + 1) * 12}m ago`,
          urgency: 'trending' as const,
        }))
      : [
          {
            id: `dyn-gen-1-${videoId || 'vid'}`,
            headline: `Videx News special desk continues in-depth analysis on ${title}`,
            category: category || 'Special Coverage',
            timestamp: '15m ago',
            urgency: 'trending' as const,
          },
          {
            id: `dyn-gen-2-${videoId || 'vid'}`,
            headline: 'Global reporting network provides verified on-the-ground news dispatches 24/7',
            category: 'World',
            timestamp: '30m ago',
            urgency: 'trending' as const,
          }
        ];

    // Category matched items from base pool
    const poolCatMatches = basePool.filter(item => 
      cat && item.category && item.category.toLowerCase().includes(cat)
    );

    // Other items from base pool
    const poolOthers = basePool.filter(item => 
      !cat || !item.category || !item.category.toLowerCase().includes(cat)
    );

    // Seeded shuffle using videoId and title so every video receives a uniquely distinct sequence!
    const seedStr = `${videoId || ''}:${title}`;
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed = (seed * 31 + seedStr.charCodeAt(i)) & 0x7fffffff;
    }

    const shuffledOthers = [...poolOthers].sort((a, b) => {
      const hA = ((a.headline.length * 43) ^ seed) % 97;
      const hB = ((b.headline.length * 43) ^ seed) % 97;
      return hA - hB;
    });

    const combined = [
      videoLead,
      ...poolCatMatches,
      ...dynamicCategoryItems,
      ...shuffledOthers,
    ];

    // Deduplicate headlines
    const seen = new Set<string>();
    const result: any[] = [];
    for (const it of combined) {
      if (!it || !it.headline) continue;
      const k = it.headline.trim().toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        result.push(it);
      }
      if (result.length >= 30) break;
    }

    return result;
  }, [videoId, title, category, channelName, tickerNewsItems]);


  const [currentVideoSrc, setCurrentVideoSrc] = useState(videoUrl);
  useEffect(() => {
    setCurrentVideoSrc(videoUrl);
    const video = videoRef.current;
    if (video) {
      video.src = videoUrl;
      video.load();
    }
  }, [videoUrl]);

  const [isPlaying, setIsPlaying] = useState(false);

  // Start video playback directly without ads
  const startVideoPlayback = () => {
    if (videoRef.current) {
      if (initialTime > 0 && Math.abs(videoRef.current.currentTime - initialTime) > 0.5) {
        videoRef.current.currentTime = initialTime;
      }
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            if (onPlay) onPlay();
          })
          .catch((err) => {
            console.log("Autoplay unmuted was prevented, attempting muted playback:", err);
            if (videoRef.current) {
              videoRef.current.muted = true;
              setIsMuted(true);
              videoRef.current
                .play()
                .then(() => {
                  setIsPlaying(true);
                  if (onPlay) onPlay();
                })
                .catch(() => {});
            }
          });
      }
    }
  };

  // Listen for global play signals (e.g. when smart intro finishes fading)
  useEffect(() => {
    const handleRemoteStartPlay = () => {
      startVideoPlayback();
    };
    window.addEventListener('videx_start_play', handleRemoteStartPlay);
    window.addEventListener('videx_start_video_playback', handleRemoteStartPlay);
    return () => {
      window.removeEventListener('videx_start_play', handleRemoteStartPlay);
      window.removeEventListener('videx_start_video_playback', handleRemoteStartPlay);
    };
  }, []);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPiP, setIsPiP] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isMouseOverVideo, setIsMouseOverVideo] = useState(false);

  const [isReported, setIsReported] = useState(false);
  const [showTickerMenu, setShowTickerMenu] = useState(false);
  const [isLooping, setIsLooping] = useState<boolean>(initialLoop);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isAutoplayEnabled, setIsAutoplayEnabled] = useState<boolean>(() => {
    if (autoPlay !== undefined) return autoPlay;
    try {
      const saved = localStorage.getItem('videx_autoplay');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });
  const [autoplayCountdown, setAutoplayCountdown] = useState<number | null>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (autoplayCountdown !== null && autoplayCountdown > 0) {
      timer = setTimeout(() => {
        setAutoplayCountdown(autoplayCountdown - 1);
      }, 1000);
    } else if (autoplayCountdown === 0) {
      setAutoplayCountdown(null);
      if (onEnded) onEnded();
    }
    return () => clearTimeout(timer);
  }, [autoplayCountdown, onEnded]);

  const toggleAutoplay = () => {
    setIsAutoplayEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('videx_autoplay', JSON.stringify(next));
      if (onAutoPlayChange) onAutoPlayChange(next);
      return next;
    });
  };



  const [customTickerBadge, setCustomTickerBadge] = useState<string>(() => channelName || userName || 'Videx News');

  useEffect(() => {
    setCustomTickerBadge(channelName || userName || 'Videx News');
  }, [channelName, userName]);

{/* toggleVideoTicker removed */}

  const [showLowerThird, setShowLowerThird] = useState<boolean>(true);
  const [lowerThirdsEnabled, setLowerThirdsEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const global = getStoredGlobalSettings();
        return global.lowerThirdAnimationsEnabled ?? true;
      } catch {}
    }
    return true;
  });

  useEffect(() => {
    const handleSettingsUpdate = (e: any) => {
      if (e?.detail) {
        setLowerThirdsEnabled(e.detail.lowerThirdAnimationsEnabled ?? true);
      } else {
        const global = getStoredGlobalSettings();
        setLowerThirdsEnabled(global.lowerThirdAnimationsEnabled ?? true);
      }
    };
    window.addEventListener('videx_global_settings_changed', handleSettingsUpdate);
    return () => window.removeEventListener('videx_global_settings_changed', handleSettingsUpdate);
  }, []);

  const [customVideoNewsText, setCustomVideoNewsText] = useState<string>(() => {
    try {
      return localStorage.getItem('videx_custom_video_news_text') || '';
    } catch {
      return '';
    }
  });

  const rawMainNewsItem = activeMainNewsHeadline || customVideoNewsText || title || 'Global News & Regional Updates';
  const mainNewsParsed = useMemo(() => {
    return extractSubheadingPrefixAndTitle(rawMainNewsItem);
  }, [rawMainNewsItem]);

  const [videoNewsAnimationStyle, setVideoNewsAnimationStyle] = useState<string>(() => {
    try {
      return localStorage.getItem('videx_video_news_text_animation') || 'broadcast-glow';
    } catch {
      return 'broadcast-glow';
    }
  });

  useEffect(() => {
    const handleNewsTextUpdate = (e: any) => {
      if (e?.detail?.videoNewsText !== undefined) {
        setCustomVideoNewsText(e.detail.videoNewsText);
      } else {
        try {
          setCustomVideoNewsText(localStorage.getItem('videx_custom_video_news_text') || '');
        } catch {}
      }
      if (e?.detail?.animationStyle) {
        setVideoNewsAnimationStyle(e.detail.animationStyle);
      } else {
        try {
          setVideoNewsAnimationStyle(localStorage.getItem('videx_video_news_text_animation') || 'broadcast-glow');
        } catch {}
      }
    };
    window.addEventListener('videx_news_text_updated', handleNewsTextUpdate);
    return () => window.removeEventListener('videx_news_text_updated', handleNewsTextUpdate);
  }, []);

  // Playback Speed State
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [showPlaybackRateMenu, setShowPlaybackRateMenu] = useState<boolean>(false);

  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    setShowPlaybackRateMenu(false);
  };

  const toggleLoop = () => {
    setIsLooping((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.loop = next;
      }
      return next;
    });
  };

  // Local Ad Rotator (100 Slots) - Managed via Local Ad Manager
  const [localAds, setLocalAds] = useState<LocalAd[]>([]);
  const [currentLocalAd, setCurrentLocalAd] = useState<LocalAd | null>(null);
  const [showVideoGraphicAd, setShowVideoGraphicAd] = useState<boolean>(false);

  useEffect(() => {
    const loadAndRotate = () => {
      try {
        const isEnabled = false;
        setShowVideoGraphicAd(false);
        try {
          localStorage.setItem('videx_show_video_ad', 'false');
        } catch {}

        const saved = localStorage.getItem('videx_local_ads_list_100');
        if (saved) {
          const parsed: LocalAd[] = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            // Filter: 1. Must be active, 2. Must have URL, 3. Must match channel or be global
            const filtered = parsed.filter(ad => {
              const isActive = ad.isActive && ad.url;
              const matchesChannel = !ad.channelName || ad.channelName === channelName;
              return isActive && matchesChannel;
            });

            setLocalAds(filtered);

            if (filtered.length > 0 && isEnabled) {
              const total10sSlots = Math.floor(Date.now() / 10000);
              const index = total10sSlots % filtered.length;
              setCurrentLocalAd(filtered[index]);
            } else {
              setCurrentLocalAd(null);
            }
          }
        }
      } catch (e) {
        console.error('Failed to sync local ads', e);
      }
    };

    loadAndRotate();
    const interval = setInterval(loadAndRotate, 1000); // Check for minute rollover
    window.addEventListener('videx_local_ad_updated', loadAndRotate);
    window.addEventListener('storage', loadAndRotate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('videx_local_ad_updated', loadAndRotate);
      window.removeEventListener('storage', loadAndRotate);
    };
  }, [channelName]);

  // Alternating state for Left Side Local Ad (Channel Name / VIDEX HUB <-> Today's Date & Time)
  const [showAltDateTime, setShowAltDateTime] = useState<boolean>(false);
  const [liveDateTimeStr, setLiveDateTimeStr] = useState<string>('');

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'short' });
      const dateStr = now.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }).toUpperCase();
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      setLiveDateTimeStr(`${dateStr} (${dayOfWeek}) • ${timeStr}`);
    };

    updateDateTime();
    const clockTimer = setInterval(updateDateTime, 1000);
    const altTimer = setInterval(() => {
      setShowAltDateTime((prev) => !prev);
    }, 3500);

    return () => {
      clearInterval(clockTimer);
      clearInterval(altTimer);
    };
  }, []);

  // Overlay Video Frames on the Video Screen (Adjustable, Enlargible, Duplicatable)
  const [activeOverlayFrames, setActiveOverlayFrames] = useState<OverlayVideoFrameConfig[]>(() => {
    return overlayFrames && overlayFrames.length > 0 ? overlayFrames : [];
  });
  const [showOverlayControls, setShowOverlayControls] = useState<boolean>(false);
  const [draggingFrameId, setDraggingFrameId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ mouseX: number; mouseY: number; frameX: number; frameY: number }>({ mouseX: 0, mouseY: 0, frameX: 0, frameY: 0 });
  const [resizingFrameId, setResizingFrameId] = useState<string | null>(null);
  const [resizeStart, setResizeStart] = useState<{ mouseX: number; startWidth: number }>({ mouseX: 0, startWidth: 200 });

  useEffect(() => {
    if (overlayFrames && overlayFrames.length > 0) {
      setActiveOverlayFrames(overlayFrames);
    }
  }, [overlayFrames]);

  // Handle Dragging and Resizing listeners on window
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (draggingFrameId && containerRef.current) {
        const bounds = containerRef.current.getBoundingClientRect();
        const deltaX = e.clientX - dragOffset.mouseX;
        const deltaY = e.clientY - dragOffset.mouseY;
        const currentFrame = activeOverlayFrames.find((f) => f.id === draggingFrameId);
        if (!currentFrame) return;

        const frameWidth = currentFrame.width || 200;
        const frameHeight = Math.round((frameWidth * 9) / 16);
        const maxX = Math.max(0, bounds.width - frameWidth);
        const maxY = Math.max(0, bounds.height - frameHeight - 40);

        const newX = Math.max(0, Math.min(maxX, dragOffset.frameX + deltaX));
        const newY = Math.max(0, Math.min(maxY, dragOffset.frameY + deltaY));

        setActiveOverlayFrames((prev) =>
          prev.map((f) => (f.id === draggingFrameId ? { ...f, x: newX, y: newY } : f))
        );
      }

      if (resizingFrameId && containerRef.current) {
        const deltaX = e.clientX - resizeStart.mouseX;
        const newWidth = Math.max(140, Math.min(500, resizeStart.startWidth + deltaX));
        setActiveOverlayFrames((prev) =>
          prev.map((f) => (f.id === resizingFrameId ? { ...f, width: Math.round(newWidth) } : f))
        );
      }
    };

    const handleMouseUp = () => {
      setDraggingFrameId(null);
      setResizingFrameId(null);
    };

    if (draggingFrameId || resizingFrameId) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingFrameId, dragOffset, resizingFrameId, resizeStart, activeOverlayFrames]);

  // Add default overlay frame on video screen
  const handleAddOverlayFrame = () => {
    const newId = `player-overlay-${Date.now()}-${activeOverlayFrames.length + 1}`;
    const newFrame: OverlayVideoFrameConfig = {
      id: newId,
      name: `Inset Frame #${activeOverlayFrames.length + 1}`,
      videoUrl: 'https://files.vidstack.io/sprite-fight/720p.mp4',
      width: 220,
      x: 16 + ((activeOverlayFrames.length * 32) % 180),
      y: 16 + ((activeOverlayFrames.length * 28) % 120),
      isMuted: true,
      opacity: 1,
    };
    setActiveOverlayFrames((prev) => [...prev, newFrame]);
  };

  // Duplicate overlay frame ("dublecatable")
  const handleDuplicateOverlayFrame = (source: OverlayVideoFrameConfig) => {
    const newId = `player-overlay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newFrame: OverlayVideoFrameConfig = {
      ...source,
      id: newId,
      name: `${source.name || 'Inset'} (Copy)`,
      x: Math.max(10, source.x + 28),
      y: Math.max(10, source.y + 24),
    };
    setActiveOverlayFrames((prev) => [...prev, newFrame]);
  };

  // Toggle enlarge overlay frame ("enlargible")
  const handleToggleEnlargeFrame = (id: string) => {
    setActiveOverlayFrames((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const targetWidth = f.width >= 320 ? 200 : 380;
          return { ...f, width: targetWidth };
        }
        return f;
      })
    );
  };

  // Adjust frame size to preset (Adjustable)
  const handleAdjustFrameSize = (id: string, width: number) => {
    setActiveOverlayFrames((prev) =>
      prev.map((f) => (f.id === id ? { ...f, width } : f))
    );
  };

  // Toggle mute on overlay frame
  const handleToggleMuteFrame = (id: string) => {
    setActiveOverlayFrames((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isMuted: !f.isMuted } : f))
    );
  };

  // Remove individual overlay frame
  const handleRemoveOverlayFrame = (id: string) => {
    setActiveOverlayFrames((prev) => prev.filter((f) => f.id !== id));
  };

  const [showCaptions, setShowCaptions] = useState(subtitlesEnabled || false);

  useEffect(() => {
    if (subtitlesEnabled !== undefined) {
      setShowCaptions(subtitlesEnabled);
    }
  }, [subtitlesEnabled]);
  const [showCaptionMenu, setShowCaptionMenu] = useState(false);
  const [captionLanguage, setCaptionLanguage] = useState(() => {
    return localStorage.getItem('videx_caption_language') || 'en';
  });
  const [captionSearch, setCaptionSearch] = useState('');
  const [vttUrl, setVttUrl] = useState<string | null>(null);
  const [activeSubtitleText, setActiveSubtitleText] = useState<string>('');
  const [parsedCues, setParsedCues] = useState<Array<{ start: number; end: number; text: string }>>([]);

  // Fetch and generate VTT subtitles blob on toggle or language change
  useEffect(() => {
    if (!showCaptions) {
      setVttUrl(null);
      setActiveSubtitleText('');
      setParsedCues([]);
      return;
    }

    const langObj = SUBTITLE_LANGUAGES.find((l) => l.code === captionLanguage) || SUBTITLE_LANGUAGES[0];
    const vttContent = `WEBVTT - Videx News Auto Subtitles (${langObj.name})

00:00.000 --> 00:04.500
[LIVE] ${title || 'Breaking News'}
Category: ${category || 'News'} | Channel: ${channelName || 'Videx News'}

00:04.500 --> 00:12.000
${langObj.sampleCaption}

00:12.000 --> 00:22.000
Broadcasting live regional updates with real-time verified telecast feed.

00:22.000 --> 00:35.000
Continuing coverage: ${title?.slice(0, 45) || 'Special Report'}... Stay tuned for further station bulletins.

00:35.000 --> 01:00.000
[${langObj.name} Subtitle Stream] Live network feed synchronized successfully.
`;

    const blob = new Blob([vttContent], { type: 'text/vtt' });
    const url = URL.createObjectURL(blob);
    setVttUrl(url);

    const cues = [
      { start: 0, end: 4.5, text: `[LIVE] ${title || 'Breaking News'} • ${category || 'News'}` },
      { start: 4.5, end: 12, text: langObj.sampleCaption },
      { start: 12, end: 22, text: `Broadcasting live regional updates with real-time verified telecast feed.` },
      { start: 22, end: 35, text: `Continuing coverage: ${title?.slice(0, 45) || 'Special Report'}... Stay tuned.` },
      { start: 35, end: 3600, text: `[${langObj.name} Subtitle Stream] Live network feed synchronized successfully.` },
    ];
    setParsedCues(cues);

    fetch(url)
      .then((res) => res.text())
      .then((txt) => {
        console.log("Fetched VTT subtitles successfully:", txt.slice(0, 60));
      })
      .catch((err) => console.warn("VTT fetch error:", err));

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [showCaptions, captionLanguage, title, category, channelName]);

  useEffect(() => {
    if (!showCaptions || parsedCues.length === 0) {
      setActiveSubtitleText('');
      return;
    }
    const currentCue = parsedCues.find((c) => currentTime >= c.start && currentTime <= c.end);
    setActiveSubtitleText(currentCue ? currentCue.text : '');
  }, [currentTime, showCaptions, parsedCues]);
  const [showAnalyticsPanel, setShowAnalyticsPanel] = useState(false);
  const [analyticsChartTab, setAnalyticsChartTab] = useState<'retention' | 'peak_periods'>('retention');
  const [totalWatchTimeSeconds, setTotalWatchTimeSeconds] = useState(0);
  const [rewatchCount, setRewatchCount] = useState(0);
  const [skipCount, setSkipCount] = useState(0);
  const [engagementData, setEngagementData] = useState<Array<{ time: string; watchScore: number; rewatches: number; skips: number }>>([
    { time: '0s', watchScore: 25, rewatches: 0, skips: 0 },
    { time: '15s', watchScore: 50, rewatches: 0, skips: 1 },
    { time: '30s', watchScore: 75, rewatches: 1, skips: 0 },
  ]);

  // Dynamic Viewer Retention Rate Curve Data
  const retentionCurveData = useMemo(() => {
    const videoDuration = duration || 300;
    const pointsCount = 10;
    const step = Math.max(1, Math.floor(videoDuration / pointsCount));
    
    return Array.from({ length: pointsCount }).map((_, i) => {
      const sec = i * step;
      const mins = Math.floor(sec / 60);
      const secs = sec % 60;
      const label = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
      const rate = Math.max(52, Math.round(100 - (i * 4.8) + (i === 3 || i === 7 ? 7 : 0)));
      return {
        timestamp: label,
        retentionRate: Math.min(100, rate),
        benchmarkAverage: 70,
        viewers: Math.round(15000 * (rate / 100)),
      };
    });
  }, [duration]);

  // Peak Viewing Periods Data (Hourly Audience Volume)
  const peakViewingPeriodsData = useMemo(() => {
    return [
      { period: '06:00 AM', concurrents: 3200, retentionPct: 82, isPeak: false },
      { period: '09:00 AM', concurrents: 7800, retentionPct: 88, isPeak: false },
      { period: '12:00 PM', concurrents: 14200, retentionPct: 93, isPeak: false },
      { period: '03:00 PM (PEAK)', concurrents: 18900, retentionPct: 96, isPeak: true },
      { period: '06:00 PM', concurrents: 16400, retentionPct: 91, isPeak: false },
      { period: '09:00 PM', concurrents: 10500, retentionPct: 86, isPeak: false },
      { period: '12:00 AM', concurrents: 4100, retentionPct: 78, isPeak: false },
    ];
  }, []);

  // Track watch time when playing
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setTotalWatchTimeSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  // Update engagement data points as time updates
  useEffect(() => {
    if (duration > 0 && currentTime > 0 && Math.floor(currentTime) % 10 === 0) {
      const timeLabel = `${Math.floor(currentTime)}s`;
      setEngagementData((prev) => {
        if (prev.some((p) => p.time === timeLabel)) return prev;
        const newPoint = {
          time: timeLabel,
          watchScore: Math.min(100, Math.floor(Math.random() * 25 + 75)),
          rewatches: rewatchCount,
          skips: skipCount,
        };
        const updated = [...prev, newPoint];
        if (updated.length > 12) updated.shift();
        return updated;
      });
    }
  }, [currentTime, duration, rewatchCount, skipCount]);

  const totalInteractions = skipCount + rewatchCount + 5;
  const skipRatePercent = totalInteractions > 0 ? Math.round((skipCount / totalInteractions) * 100) : 10;
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pipWindowRef = useRef<any>(null);

  const storageKey = React.useMemo(() => `videx_video_progress_${videoUrl}`, [videoUrl]);

  useEffect(() => {
    return () => {
      if (pipWindowRef.current) {
        pipWindowRef.current.close();
      }
    };
  }, []);

  // Video initialization & reset on videoUrl change with robust canplay handling
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsPlaying(false);
    setCurrentTime(initialTime);
    if (initialTime > 0) {
      video.currentTime = initialTime;
    }

    const handleCanPlay = () => {
      if (autoPlay) {
        startVideoPlayback();
      }
    };

    video.addEventListener('canplay', handleCanPlay, { once: true });
    video.load();

    if (autoPlay) {
      if (video.readyState >= 3) {
        startVideoPlayback();
      }
    } else {
      video.pause();
      if (onPause) onPause();
    }

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [videoUrl, autoPlay, initialTime]);

  // Top text overlays: Date of video uploaded at top left, Channel name display at top middle, Videx News text display at top right
  // Without any symbols, display first 1-5 seconds, fade slowly
  const removeAllSymbols = (text?: string): string => {
    if (!text) return '';
    return text.replace(/[^a-zA-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  };

  // Top text overlays: Date of video uploaded at top left (first 3 seconds), Channel name display at top right
  const isStartOverlay = currentTime < 3.0;
  const isEndOverlay = duration > 0 && (duration - currentTime) < 3.0;
  const isOverlayVisible = isStartOverlay || isEndOverlay;

  // Last 3 seconds overlay: "Thanks for Watching our channel" with fade effect
  const isThanksOverlay = duration > 0 && (duration - currentTime) <= 3.0 && (duration - currentTime) >= 0;
  let thanksOpacity = 0;
  if (isThanksOverlay) {
    const remaining = duration - currentTime;
    if (remaining >= 2.5) {
      thanksOpacity = (3.0 - remaining) / 0.5;
    } else if (remaining <= 0.5) {
      thanksOpacity = remaining / 0.5;
    } else {
      thanksOpacity = 1;
    }
  }

  // Center Videx News broadcast intro overlay removed
  const isCenterBrandVisible = false;
  const centerBrandOpacity = 0;

  let overlayOpacity = 0;
  if (isStartOverlay) {
    overlayOpacity = currentTime <= 2.4
      ? 1
      : Math.max(0, (3.0 - currentTime) / 0.6);
  } else if (isEndOverlay) {
    const endRemaining = duration - currentTime;
    overlayOpacity = endRemaining <= 2.4
      ? 1
      : Math.max(0, (3.0 - endRemaining) / 0.6);
  }

  const displayDate = useMemo(() => {
    let dateObj: Date | null = null;
    if (uploadedAt) {
      dateObj = parseDateOrRelative(uploadedAt);
    }
    if (!dateObj || isNaN(dateObj.getTime())) {
      dateObj = new Date(2026, 8, 8);
    }
    const rawClean = (uploadedAt
      ? uploadedAt.replace(/^[\(\s]*(Posted\s*On|Posted):\s*/i, '').replace(/[\)\s]*$/, '')
      : '08 Sep 2026')
      .replace(/\s*\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\)/i, '')
      .replace(/\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/i, '')
      .trim();
    
    return `Posted On: ${rawClean}`;
  }, [uploadedAt]);

  const [profileName, setProfileName] = useState(() => {
    if (typeof window !== 'undefined') {
      return userName || 
             localStorage.getItem('videx_user_profile_name') || 
             localStorage.getItem('videx_user_name') || 
             localStorage.getItem('videx_user_email') || 
              'Geddada Vijaykumar';
    }
    return userName || 'Geddada Vijaykumar';
  });

  const [profileAvatar, setProfileAvatar] = useState(() => {
    if (typeof window !== 'undefined') {
      return userAvatar || 
             localStorage.getItem('videx_user_profile_avatar') || 
             localStorage.getItem('videx_user_avatar') || '';
    }
    return userAvatar || '';
  });

  // 5-second rotating badge for Channel Name, Today's Date, and Live Time
  const [rotatingInfoIndex, setRotatingInfoIndex] = useState<number>(0);
  const [liveClock, setLiveClock] = useState<Date>(() => new Date());
  const [isMuteAnimating, setIsMuteAnimating] = useState(false);

  useEffect(() => {
    const clockTimer = setInterval(() => {
      setLiveClock(new Date());
    }, 1000);

    const rotateTimer = setInterval(() => {
      setRotatingInfoIndex((prev) => (prev + 1) % 3);
    }, 5000);

    return () => {
      clearInterval(clockTimer);
      clearInterval(rotateTimer);
    };
  }, []);

  useEffect(() => {
    if (userName) setProfileName(userName);
    if (userAvatar) setProfileAvatar(userAvatar);

    const handleProfileSync = () => {
      if (typeof window !== 'undefined') {
        const name = userName || 
                     localStorage.getItem('videx_user_profile_name') || 
                     localStorage.getItem('videx_user_name') || 
                     localStorage.getItem('videx_user_email') || 
                     'Geddada Vijaykumar';
        const avatar = userAvatar || 
                       localStorage.getItem('videx_user_profile_avatar') || 
                       localStorage.getItem('videx_user_avatar') || '';
        setProfileName(name);
        setProfileAvatar(avatar);
      }
    };
    window.addEventListener('videx_user_profile_updated', handleProfileSync);
    return () => window.removeEventListener('videx_user_profile_updated', handleProfileSync);
  }, [userName, userAvatar]);

  const displayChannel = removeAllSymbols(channelName || 'Videx News');
  const displayBrand = 'Videx News';

  // Periodic top-right channel name, date & day, and time once for every two minutes (120 seconds) for 6 seconds with animation
  const totalSeconds = Math.floor(currentTime);
  const cycleTime = totalSeconds % 120;
  const isPeriodicBannerVisible = isPlaying && cycleTime >= 0 && cycleTime < 6;
  let periodicBannerOpacity = 0;
  if (isPeriodicBannerVisible) {
    if (cycleTime <= 1.0) {
      periodicBannerOpacity = cycleTime; // Fade in over 1s
    } else if (cycleTime >= 5.0) {
      periodicBannerOpacity = Math.max(0, 6.0 - cycleTime); // Fade out over last 1s
    } else {
      periodicBannerOpacity = 1;
    }
  }

  const [currentClockTime, setCurrentClockTime] = useState(() => {
    const d = new Date();
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setCurrentClockTime(d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const currentDayDate = 'Tue, 08 Sep 2026';

  const selectedLang = SUBTITLE_LANGUAGES.find((l) => l.code === captionLanguage) || SUBTITLE_LANGUAGES[0];

  const handleSelectLanguage = (code: string) => {
    setCaptionLanguage(code);
    localStorage.setItem('videx_caption_language', code);
    setShowCaptionMenu(false);
    if (!showCaptions) setShowCaptions(true);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (initialTime > 0) {
      video.currentTime = initialTime;
    }

    const handleEnterPiP = () => setIsPiP(true);
    const handleLeavePiP = () => setIsPiP(false);

    video.addEventListener('enterpictureinpicture', handleEnterPiP);
    video.addEventListener('leavepictureinpicture', handleLeavePiP);

    return () => {
      video.removeEventListener('enterpictureinpicture', handleEnterPiP);
      video.removeEventListener('leavepictureinpicture', handleLeavePiP);
    };
  }, [videoUrl, initialTime]);



  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.loop = isLooping;
    }
  }, [isLooping, currentVideoSrc]);

  useEffect(() => {
    if (seekToTime === undefined || seekToTime === null) return;
    const targetSeconds = typeof seekToTime === 'object' ? seekToTime.seconds : seekToTime;
    const video = videoRef.current;
    if (!video || isNaN(targetSeconds)) return;

    video.currentTime = targetSeconds;
    setCurrentTime(targetSeconds);
    video.play().then(() => {
      setIsPlaying(true);
      if (onPlay) onPlay();
    }).catch(() => {});
  }, [seekToTime, onPlay]);

  const togglePlay = React.useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      setIsPlaying(false);
      if (onPause) onPause();
    } else {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            if (onPlay) onPlay();
          })
          .catch((err) => {
            console.warn("Play error, attempting muted fallback:", err);
            video.muted = true;
            setIsMuted(true);
            video.play()
              .then(() => {
                setIsPlaying(true);
                if (onPlay) onPlay();
              })
              .catch(e => console.warn("Muted play fallback error:", e));
          });
      }
    }
  }, [onPause, onPlay]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const cur = video.currentTime;
    const dur = video.duration || duration || 0;
    if (Math.abs(cur - currentTime) >= 0.25) {
      setCurrentTime(cur);
      // Save progress to localStorage for persistence across grid views
      if (videoId) {
        try {
          const progressData = {
            currentTime: cur,
            duration: dur,
            timestamp: Date.now()
          };
          localStorage.setItem(`videx_progress_${videoId}`, JSON.stringify(progressData));
          // Dispatch custom event for real-time UI updates in other components (like VideoCard)
          window.dispatchEvent(new CustomEvent('videx_progress_updated', { 
            detail: { videoId, ...progressData } 
          }));
        } catch (e) {
          console.warn('Failed to save video progress:', e);
        }
      }
    }
    if (onTimeUpdate) onTimeUpdate(cur, dur);
  };



  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration);
  };

  const handleSeek = (val: number | React.ChangeEvent<HTMLInputElement>) => {
    const newTime = typeof val === 'number' ? val : parseFloat(val.target.value);
    setCurrentTime(newTime);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    setIsMuted(newVol === 0);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      videoRef.current.muted = newVol === 0;
    }
  };

  const toggleMute = React.useCallback(() => {
    setIsMuteAnimating(true);
    setTimeout(() => setIsMuteAnimating(false), 450);
    if (videoRef.current) {
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      videoRef.current.muted = nextMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    const handleRemoteMute = () => {
      if (videoRef.current) {
        setIsMuteAnimating(true);
        setTimeout(() => setIsMuteAnimating(false), 450);
        videoRef.current.muted = true;
        setIsMuted(true);
      }
    };
    window.addEventListener('videx_mute_current_video', handleRemoteMute);
    return () => window.removeEventListener('videx_mute_current_video', handleRemoteMute);
  }, []);



  const skipForward = () => {
    if (!videoRef.current) return;
    const newTime = Math.min(duration, videoRef.current.currentTime + 10);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setSkipCount((prev) => prev + 1);
  };

  const skipBackward = () => {
    if (!videoRef.current) return;
    const newTime = Math.max(0, videoRef.current.currentTime - 10);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setRewatchCount((prev) => prev + 1);
  };

  useEffect(() => {
    const handleSkipAdsSignal = () => {
      skipForward();
    };
    window.addEventListener('videx_skip_ads', handleSkipAdsSignal);
    return () => window.removeEventListener('videx_skip_ads', handleSkipAdsSignal);
  }, [duration]);

  const toggleFullscreen = React.useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch((err) => console.error(err));
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFs = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement ||
        (containerRef.current && (document as any).webkitCurrentFullScreenElement === containerRef.current)
      );
      setIsFullscreen(isFs);
      if (isFs) {
        try {
          const orientation = screen.orientation as any;
          if (orientation && typeof orientation.lock === 'function') {
            orientation.lock('landscape').catch(() => {});
          }
        } catch {}
      } else {
        try {
          const orientation = screen.orientation as any;
          if (orientation && typeof orientation.unlock === 'function') {
            orientation.unlock();
          }
        } catch {}
      }
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      // Auto-rotation logic: Landscape (gamma > beta) -> Fullscreen, Portrait (beta > gamma) -> Exit
      if (e.beta !== null && e.gamma !== null) {
        const isLandscape = Math.abs(e.gamma) > Math.abs(e.beta);
        const isCurrentlyFullscreen = !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
        
        if (isLandscape && !isCurrentlyFullscreen) {
          toggleFullscreen();
        } else if (!isLandscape && isCurrentlyFullscreen) {
          if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          } else if ((document as any).webkitExitFullscreen) {
            (document as any).webkitExitFullscreen();
          }
        }
      }
    };

    window.addEventListener('deviceorientation', handleDeviceOrientation);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    return () => {
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);



  const togglePiP = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiP(false);
      } else if (document.pictureInPictureEnabled && video.requestPictureInPicture) {
        await video.requestPictureInPicture();
        setIsPiP(true);
      } else {
        // Fallback: trigger in-app floating mini-player
        window.dispatchEvent(new CustomEvent('videx_toggle_pip', { detail: { videoId } }));
      }
    } catch (err) {
      console.warn('Native Picture-in-Picture error, falling back to in-app floating mini-player:', err);
      window.dispatchEvent(new CustomEvent('videx_toggle_pip', { detail: { videoId } }));
    }
  };

  const handleMouseEnter = () => {
    setIsMouseOverVideo(true);
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
  };

  const handleMouseMove = () => {
    setIsMouseOverVideo(true);
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
  };

  const handleMouseLeave = () => {
    setIsMouseOverVideo(false);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      setShowControls(false);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const [isShutterFlashing, setIsShutterFlashing] = useState(false);

  const handleTakeSnapshot = React.useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const currentSecs = Math.floor(video.currentTime || 0);

    setIsShutterFlashing(true);
    setTimeout(() => setIsShutterFlashing(false), 250);

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    let capturedUrl = '';
    if (ctx) {
      try {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const fontSize = Math.max(16, Math.floor(canvas.width / 45));
        ctx.font = `bold ${fontSize}px sans-serif`;
        const timeFormatted = formatTime(currentSecs);
        const text = `VIDEX NEWS • ${timeFormatted}`;
        const textWidth = ctx.measureText(text).width;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(canvas.width - textWidth - 30, canvas.height - fontSize * 2 - 10, textWidth + 20, fontSize * 1.8);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, canvas.width - textWidth - 20, canvas.height - fontSize * 0.8);
        capturedUrl = canvas.toDataURL('image/png');
      } catch (err) {
        console.warn('Canvas capture blocked by CORS, falling back to poster:', err);
      }
    }
    if (!capturedUrl) capturedUrl = posterUrl || '';

    if (onSnapshot) {
      onSnapshot(capturedUrl, currentSecs);
    } else {
      window.dispatchEvent(
        new CustomEvent('videx-snapshot-captured', {
          detail: { dataUrl: capturedUrl, timestampSeconds: currentSecs },
        })
      );
    }
  }, [posterUrl, onSnapshot]);

  // Web Share API handler for video player
  const [isShared, setIsShared] = useState(false);

  const handleShareVideo = React.useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    shareNewsStory({
      id: videoId || video?.id,
      title: title || video?.title || 'Videx News Broadcast',
      text: `${title || 'News Story'} • Videx News Ground Broadcast`,
      url: videoUrl,
      category: category || video?.category,
    }).then((success) => {
      if (success) {
        setIsShared(true);
        setTimeout(() => setIsShared(false), 2200);
      }
    });
  }, [videoId, video, title, videoUrl, category]);



  useEffect(() => {
    const onTrigger = () => handleTakeSnapshot();
    window.addEventListener('videx-trigger-snapshot', onTrigger);
    return () => window.removeEventListener('videx-trigger-snapshot', onTrigger);
  }, [handleTakeSnapshot]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Guard against typing in input fields
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target as HTMLElement).isContentEditable
      ) {
        return;
      }

      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        togglePlay();
        return;
      }

      switch (event.key.toLowerCase()) {
        case 'k':
          togglePlay();
          break;
        case 'm':
          toggleMute();
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 's':
          handleTakeSnapshot();
          break;
        case 'r':
          setIsLooping((prev) => {
            const next = !prev;
            if (videoRef.current) {
              videoRef.current.loop = next;
            }
            return next;
          });
          break;
        case 'c':
          setShowCaptions((prev) => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [togglePlay, toggleMute, toggleFullscreen, handleTakeSnapshot]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={() => {
        setIsMouseOverVideo(true);
        setShowControls(true);
      }}
      className="relative group bg-black rounded-xl overflow-hidden shadow-2xl select-none transition-all w-full aspect-video"
    >
      {/* Visual Camera Shutter Flash */}
      {isShutterFlashing && (
        <div className="absolute inset-0 bg-white/80 z-50 pointer-events-none transition-opacity duration-300" />
      )}

      {/* Contextual Tags Overlay (Locations, People, Products) */}
      <ContextualTagsOverlay tags={contextualTags} currentTime={currentTime} />
      
      {/* Video Tag */}
      <video
        ref={videoRef}
        id="active-video-element"
        crossOrigin="anonymous"
        src={currentVideoSrc}
        loop={isLooping}
        poster={getVideoThumbnail(posterUrl)}
        playsInline
        autoPlay={false}
        muted={isMuted}
        style={{ filter: getVideoFilterCss(video?.videoFilter) }}
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onError={(e) => {
          console.warn("Video failed to load, falling back to sample stream:", e);
          if (currentVideoSrc !== 'https://files.vidstack.io/sprite-fight/720p.mp4') {
            setCurrentVideoSrc('https://files.vidstack.io/sprite-fight/720p.mp4');
          }
        }}
        onPlay={() => {
          setIsPlaying(true);
          if (onPlay) onPlay();
        }}
        onPause={() => {
          setIsPlaying(false);
          if (onPause) onPause();
        }}
        onEnded={() => {
          if (isLooping) {
            const video = videoRef.current;
            if (video) {
              video.currentTime = 0;
              video.play().then(() => {
                setIsPlaying(true);
              }).catch(() => {});
            }
            return;
          }
          setIsPlaying(false);
          if (isAutoplayEnabled && onEnded) {
            setAutoplayCountdown(5);
          } else if (onEnded) {
            onEnded();
          }
        }}
        className="w-full h-full object-contain cursor-pointer bg-black"
      >
        {vttUrl && (
          <track kind="subtitles" src={vttUrl} srcLang={captionLanguage} label={selectedLang.name} default />
        )}
      </video>





      {/* Videx News Broadcast Display: Clean static presentation tuned to 1 second only */}
      {isCenterBrandVisible && (
        <div
          id="video-overlay-videx-news-container"
          className="absolute inset-0 z-30 flex flex-col items-center justify-center -translate-y-24 sm:-translate-y-36 md:-translate-y-44 pointer-events-none select-none px-4 transition-opacity duration-200"
          style={{ opacity: centerBrandOpacity }}
        >
          <div
            id="video-overlay-videx-news"
            className="relative px-6 py-2.5 sm:px-9 sm:py-3.5 rounded-xl sm:rounded-2xl bg-black/60 dark:bg-black/70 backdrop-blur-xl border border-white/20 shadow-[0_12px_40px_rgba(0,0,0,0.85)] flex items-center justify-center gap-2.5 sm:gap-3"
          >
            {/* Subtle ambient radiant broadcast glow behind brand text */}
            <div className="absolute -inset-4 bg-gradient-to-r from-red-600/25 via-red-500/15 to-red-600/25 blur-xl rounded-full opacity-80 pointer-events-none" />

            {/* Videx News Title - Pure text without circle */}
            <span className="relative text-white text-lg sm:text-2xl md:text-3xl font-bold tracking-widest uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] whitespace-nowrap">
              {displayBrand}
            </span>
          </div>
        </div>
      )}

      {/* Thanks for Watching our channel overlay (Last 3 seconds with fade) */}
      {isThanksOverlay && (
        <div
          id="video-thanks-for-watching-overlay"
          className="absolute inset-0 z-40 flex flex-col items-center justify-center pointer-events-none select-none px-4 transition-opacity duration-300"
          style={{ opacity: thanksOpacity }}
        >
          <div className="px-6 py-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.8)] text-center space-y-1">
            <div className="text-white text-lg sm:text-2xl md:text-3xl font-bold tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              Thanks for watching
            </div>
            <div className="text-white text-lg sm:text-2xl md:text-3xl font-bold tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              our channel
            </div>
          </div>
        </div>
      )}


      {/* Enhanced Autoplay Next Video Countdown Overlay */}
      <AnimatePresence>
        {autoplayCountdown !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[60] flex items-center justify-center bg-zinc-950/90 backdrop-blur-xl select-none pointer-events-auto"
          >
            <div className="text-center space-y-8 max-w-sm px-8">
              {/* Spinning Circular Progress Countdown */}
              <div className="relative w-28 h-28 mx-auto">
                <svg className="w-full h-full -rotate-90 drop-shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                  <circle
                    cx="56"
                    cy="56"
                    r="52"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="transparent"
                    className="text-white/5"
                  />
                  <motion.circle
                    cx="56"
                    cy="56"
                    r="52"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray="327"
                    initial={{ strokeDashoffset: 327 }}
                    animate={{ strokeDashoffset: 327 * (autoplayCountdown / 5) }}
                    transition={{ duration: 1, ease: "linear" }}
                    className="text-red-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white font-mono leading-none">{autoplayCountdown}</span>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase mt-1">secs</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-white text-3xl font-black tracking-tight uppercase italic flex items-center justify-center gap-2">
                  <FastForward className="w-6 h-6 text-red-500 fill-current" />
                  Up Next
                </h3>
                <p className="text-zinc-400 text-sm font-medium leading-relaxed">
                  The next broadcast in your queue will start automatically.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (onEnded) onEnded();
                    setAutoplayCountdown(null);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-white text-black font-black text-sm hover:bg-zinc-200 transition-all active:scale-95 shadow-[0_8px_30px_rgb(0,0,0,0.4)] uppercase tracking-wider"
                >
                  Play Now
                </button>
                <button
                  type="button"
                  onClick={() => setAutoplayCountdown(null)}
                  className="w-full py-3 rounded-2xl bg-white/5 text-white font-bold text-xs hover:bg-white/10 transition-all active:scale-95 border border-white/10 uppercase tracking-widest"
                >
                  Cancel Autoplay
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Caption Overlay - Positioned higher up on video and strictly in a single line */}
      {showCaptions && activeSubtitleText && (
        <div className="absolute bottom-28 sm:bottom-32 md:bottom-36 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-black/85 text-white font-bold text-xs sm:text-sm md:text-base rounded-xl backdrop-blur-md pointer-events-none text-center max-w-[90%] sm:max-w-2xl shadow-2xl border border-white/20 whitespace-nowrap overflow-hidden text-ellipsis animate-in fade-in duration-150 z-30 drop-shadow-md">
          {activeSubtitleText.replace(/\r?\n+/g, ' • ').trim()}
        </div>
      )}

      {/* Real-Time Audience Engagement Analytics Dashboard using Recharts */}
      {showAnalyticsPanel && (
        <div className="absolute inset-3 sm:inset-6 z-50 bg-zinc-950/95 backdrop-blur-2xl border border-zinc-800 rounded-3xl shadow-2xl p-4 sm:p-6 flex flex-col text-white overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500 shadow-xs">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                  <span>Audience Engagement Dashboard</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold uppercase">
                    Live Telemetry
                  </span>
                </h3>
                <p className="text-xs text-zinc-400">
                  Real-time viewer retention rate, peak viewing periods & engagement analytics for "{title.slice(0, 32)}..."
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowAnalyticsPanel(false)}
              className="w-8 h-8 rounded-full bg-zinc-800/80 hover:bg-zinc-700 flex items-center justify-center text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Close Analytics Dashboard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Metric Summary Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-400">Watch Time</span>
                <Clock className="w-4 h-4 text-blue-400" />
              </div>
              <h4 className="text-lg sm:text-xl font-black font-mono text-white">{formatTime(totalWatchTimeSeconds)}</h4>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-400">Avg Retention</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <h4 className="text-lg sm:text-xl font-black font-mono text-emerald-400">88.4%</h4>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-400">Peak Period</span>
                <Activity className="w-4 h-4 text-amber-400" />
              </div>
              <h4 className="text-xs sm:text-sm font-black text-amber-300 truncate">3:00 PM (18.9K)</h4>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-400">Re-Watches</span>
                <Repeat className="w-4 h-4 text-indigo-400" />
              </div>
              <h4 className="text-lg sm:text-xl font-black font-mono text-indigo-300">{rewatchCount}</h4>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between shadow-xs col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-400">Skip Rate</span>
                <BarChart3 className="w-4 h-4 text-red-400" />
              </div>
              <h4 className="text-lg sm:text-xl font-black font-mono text-red-400">{skipRatePercent}%</h4>
            </div>
          </div>

          {/* Recharts Dashboard Container with Tab Selector */}
          <div className="flex-1 min-h-[220px] bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-zinc-800/60">
              <div className="flex items-center gap-1.5 p-1 bg-zinc-950/80 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setAnalyticsChartTab('retention')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    analyticsChartTab === 'retention'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Viewer Retention Rate (%)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAnalyticsChartTab('peak_periods')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    analyticsChartTab === 'peak_periods'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Peak Viewing Periods</span>
                </button>
              </div>

              <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Live Recharts Analytics</span>
              </div>
            </div>

            {/* CHART VIEW 1: Viewer Retention Rate Curve */}
            {analyticsChartTab === 'retention' && (
              <div className="flex-1 w-full h-[180px] sm:h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={retentionCurveData}>
                    <defs>
                      <linearGradient id="retentionGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="timestamp" stroke="#71717a" fontSize={11} tickLine={false} />
                    <YAxis stroke="#71717a" domain={[0, 100]} fontSize={11} tickLine={false} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#09090b',
                        borderColor: '#27272a',
                        borderRadius: '16px',
                        color: '#fff',
                        fontSize: '12px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.8)'
                      }}
                      formatter={(val: any) => [`${val}%`, 'Retention Rate']}
                    />
                    <Area
                      type="monotone"
                      dataKey="retentionRate"
                      name="Retention Rate"
                      stroke="#ef4444"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#retentionGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* CHART VIEW 2: Peak Viewing Periods Bar Chart */}
            {analyticsChartTab === 'peak_periods' && (
              <div className="flex-1 w-full h-[180px] sm:h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={peakViewingPeriodsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="period" stroke="#71717a" fontSize={10} tickLine={false} />
                    <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#09090b',
                        borderColor: '#27272a',
                        borderRadius: '16px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [`${Number(val).toLocaleString()} Viewers`, 'Concurrent Audience']}
                    />
                    <Bar dataKey="concurrents" radius={[8, 8, 0, 0]}>
                      {peakViewingPeriodsData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.isPeak ? '#f59e0b' : '#3b82f6'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}



      {/* Center Play Overlay when paused */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer transition-opacity"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform pl-1">
            <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-white" />
          </div>
        </div>
      )}



      {/* RENDER OVERLAY VIDEO FRAMES DIRECTLY ON THE VIDEO SCREEN */}
      {activeOverlayFrames.map((frame, index) => {
        const frameHeight = Math.round((frame.width * 9) / 16);
        const isEnlarged = frame.width >= 320;
        return (
          <div
            key={frame.id}
            id={`player-overlay-frame-${frame.id}`}
            style={{
              left: `${frame.x}px`,
              top: `${frame.y}px`,
              width: `${frame.width}px`,
              zIndex: 35 + index,
            }}
            className="absolute rounded-xl overflow-hidden border-2 border-blue-500/80 bg-zinc-950/95 shadow-2xl backdrop-blur-md group/frame select-none transition-shadow hover:border-blue-400"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Drag handle, name, controls */}
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setDraggingFrameId(frame.id);
                setDragOffset({
                  mouseX: e.clientX,
                  mouseY: e.clientY,
                  frameX: frame.x,
                  frameY: frame.y,
                });
              }}
              className="px-2 py-1 bg-gradient-to-r from-blue-950 via-zinc-900 to-zinc-900 text-white flex items-center justify-between gap-1 cursor-move border-b border-blue-500/30"
              title="Drag to reposition on video screen"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <Move className="w-3 h-3 text-blue-400 shrink-0" />
                <span className="text-[10px] font-bold font-mono text-zinc-200 truncate">
                  {frame.name || `Overlay #${index + 1}`}
                </span>
                <span className="text-[8px] px-1 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono">
                  {frame.width}p
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0" onMouseDown={(e) => e.stopPropagation()}>
                {/* Enlarge / Restore Button ("enlargible") */}
                <button
                  type="button"
                  onClick={() => handleToggleEnlargeFrame(frame.id)}
                  title={isEnlarged ? "Shrink to standard size" : "Enlarge overlay frame"}
                  className="p-1 rounded hover:bg-white/10 text-amber-400 hover:text-white transition cursor-pointer"
                >
                  {isEnlarged ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                </button>

                {/* Duplicate Button ("dublecatable") */}
                <button
                  type="button"
                  onClick={() => handleDuplicateOverlayFrame(frame)}
                  title="Duplicate overlay frame"
                  className="p-1 rounded hover:bg-white/10 text-blue-400 hover:text-white transition cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                </button>

                {/* Mute / Unmute */}
                <button
                  type="button"
                  onClick={() => handleToggleMuteFrame(frame.id)}
                  title={frame.isMuted ? "Unmute inset audio" : "Mute inset audio"}
                  className="p-1 rounded hover:bg-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
                >
                  {frame.isMuted ? <VolumeX className="w-3 h-3 text-red-400" /> : <Volume2 className="w-3 h-3 text-emerald-400" />}
                </button>

                {/* Close / Remove */}
                <button
                  type="button"
                  onClick={() => handleRemoveOverlayFrame(frame.id)}
                  title="Remove overlay frame"
                  className="p-1 rounded hover:bg-red-500/30 text-zinc-400 hover:text-red-300 transition cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Inset Video Player Screen */}
            <div className="relative bg-black" style={{ height: `${frameHeight}px` }}>
              <video
                src={frame.videoUrl || 'https://files.vidstack.io/sprite-fight/720p.mp4'}
                className="w-full h-full object-cover"
                autoPlay
                loop
                playsInline
                muted={frame.isMuted !== false}
              />

              {/* Quick Size Selector Overlay on Hover (Adjustable) */}
              <div className="absolute bottom-1 left-1 opacity-0 group-hover/frame:opacity-100 transition-opacity flex items-center gap-1 bg-black/80 backdrop-blur-xs px-1.5 py-0.5 rounded-md border border-white/15 z-10">
                <span className="text-[8px] font-bold text-zinc-400">Size:</span>
                {[
                  { label: 'S', w: 160 },
                  { label: 'M', w: 240 },
                  { label: 'L', w: 320 },
                  { label: 'XL', w: 400 },
                ].map((sz) => (
                  <button
                    key={sz.label}
                    type="button"
                    onClick={() => handleAdjustFrameSize(frame.id, sz.w)}
                    className={`px-1 py-0.2 text-[8px] font-bold rounded cursor-pointer ${
                      frame.width === sz.w ? 'bg-blue-600 text-white' : 'text-zinc-300 hover:bg-white/20'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>

              {/* Duration Display in Bottom-Right Corner (e.g., '02:45') */}
              <div className="absolute bottom-1 right-5 pointer-events-none px-1.5 py-0.5 rounded bg-black/85 text-[8.5px] font-mono font-bold text-white border border-white/20 shadow-md z-10 flex items-center gap-1">
                <span>02:45</span>
              </div>

              {/* Drag Resize Handle at Bottom-Right Corner (Adjustable) */}
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setResizingFrameId(frame.id);
                  setResizeStart({
                    mouseX: e.clientX,
                    startWidth: frame.width,
                  });
                }}
                title="Drag to adjust screen size"
                className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize flex items-end justify-end p-0.5 text-blue-400 hover:text-white bg-black/60 rounded-tl z-20"
              >
                <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 6 6">
                  <path d="M5 1v4H1" stroke="currentColor" strokeWidth="1.2" fill="none" />
                </svg>
              </div>
            </div>
          </div>
        );
      })}

      {/* Standalone Scrolling News Ticker at bottom of the video (when live lower third banner is disabled) */}
{/* Standalone ticker removed */}

      {/* Control Bar - Restored to original place at the bottom */}
      <div
        id="video-control-bar"
        className={`absolute left-0 right-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3 pt-8 transition-all duration-300 ${
          isMouseOverVideo || (!isPlaying && showControls)
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none translate-y-2'
        }`}
      >
        {/* Sleek Custom-Styled Video Progress Bar Overlay with Current Playback vs Total Duration */}
        <div className="mb-2.5 px-1" id="hover-video-progress-bar">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold text-zinc-300 mb-1 px-1 select-none pointer-events-none drop-shadow-sm">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-white font-extrabold text-[12px]">{formatTime(currentTime)}</span>
              <span className="text-zinc-400 font-normal">/</span>
              <span className="inline-flex items-center gap-1 text-zinc-200 font-semibold bg-white/10 px-1.5 py-0.5 rounded border border-white/10">
                <span className="text-[9.5px] uppercase tracking-wider text-zinc-400 font-bold">Duration:</span>
                <span className="text-white font-mono font-bold">{formatTime(duration)}</span>
              </span>
            </div>
            {/* Visual Consumed Progress Indicator for Longer News Pieces */}
            <div className="flex items-center gap-1.5 text-[10.5px] text-zinc-200 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded border border-white/15 shadow-sm">
              <span className={`w-1.5 h-1.5 rounded-full ${duration > 0 && Math.round((currentTime / duration) * 100) >= 90 ? 'bg-emerald-400' : 'bg-red-500 animate-pulse'}`} />
              <span className="text-[9.5px] uppercase tracking-wider text-zinc-400 font-bold">Consumed:</span>
              <span className="text-amber-300 font-bold font-mono">
                {duration > 0 ? Math.min(100, Math.max(0, Math.round((currentTime / duration) * 100))) : 0}%
              </span>
              {duration > 0 && (
                <span className="text-[9.5px] text-zinc-400 font-normal hidden sm:inline">
                  ({formatTime(Math.max(0, duration - currentTime))} left)
                </span>
              )}
            </div>
          </div>
          <VideoScrubber
            currentTime={currentTime}
            duration={duration}
            onSeek={handleSeek}
            formatTime={formatTime}
            chapters={chapters}
            videoUrl={currentVideoSrc || videoUrl}
            posterUrl={posterUrl}
            uploadedAt={uploadedAt}
            uploadTimestamp={uploadTimestamp}
            video={video}
          />
        </div>

        {/* Bottom Control Buttons */}
        <div className="flex items-center justify-between text-white text-xs sm:text-sm">
          {/* Left Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Play/Pause Button */}
            <button
              type="button"
              onClick={togglePlay}
              className="p-1.5 text-white hover:text-red-500 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95"
              title={isPlaying ? "Pause (k / Space)" : "Play (k / Space)"}
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
            </button>

            {/* Backward 10s */}
            <button
              type="button"
              onClick={skipBackward}
              className="p-1 hover:text-red-500 transition-colors flex items-center gap-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95"
              title="Backward 10 seconds (j)"
              aria-label="Backward 10 seconds"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-xs font-bold">10</span>
            </button>

            {/* Forward 10s */}
            <button
              type="button"
              onClick={skipForward}
              className="p-1 hover:text-red-500 transition-colors flex items-center gap-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95"
              title="Forward 10 seconds (l)"
              aria-label="Forward 10 seconds"
            >
              <FastForward className="w-4 h-4" />
              <span className="text-xs font-bold">10</span>
            </button>

            {/* Volume Control: Accessible Volume Slider */}
            <div className="flex items-center gap-1.5 sm:gap-2 group/volume">
              <button 
                type="button"
                onClick={toggleMute} 
                className="p-1 text-zinc-200 hover:text-white rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors active:scale-95"
                title={isMuted || volume === 0 ? "Unmute (m)" : "Mute (m)"}
                aria-label={isMuted || volume === 0 ? "Unmute sound" : "Mute sound"}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                aria-label="Volume slider"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((isMuted ? 0 : volume) * 100)}
                aria-valuetext={`${Math.round((isMuted ? 0 : volume) * 100)}% volume`}
                title={`Volume: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
                className="w-16 sm:w-20 md:w-24 h-1.5 bg-white/30 accent-red-600 rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-all"
              />
            </div>

            {/* Time Indicator (Bold & +10% Text Size) */}
            <div className="font-mono text-[13px] sm:text-[13.5px] font-bold text-zinc-100 tracking-wide select-none">
              <span>{formatTime(currentTime)}</span>
              <span className="mx-1 text-zinc-400">/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-4">







            {/* Playback Speed Dropdown */}
            <div className="relative">
              <button
                type="button"
                id="btn-player-playback-speed"
                onClick={() => setShowPlaybackRateMenu(!showPlaybackRateMenu)}
                className="px-2.5 py-1 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border border-zinc-700 shadow-sm"
                title="Playback Speed (0.5x, 1x, 1.5x, 2x)"
              >
                <span>{playbackRate}x</span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>

              {showPlaybackRateMenu && (
                <div className="absolute bottom-10 right-0 w-32 bg-zinc-900/95 border border-zinc-700 rounded-xl shadow-2xl p-1.5 text-xs text-white z-50 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-800 mb-1">
                    Playback Speed
                  </div>
                  {[0.5, 1, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => handlePlaybackRateChange(rate)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors flex items-center justify-between cursor-pointer ${
                        playbackRate === rate ? 'bg-red-600 text-white font-bold' : 'text-zinc-200'
                      }`}
                    >
                      <span>{rate}x</span>
                      {playbackRate === rate && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Captions Toggle & Language Menu */}
            <div className="relative group/cc">
              <button
                type="button"
                onClick={() => setShowCaptions(!showCaptions)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setShowCaptionMenu(!showCaptionMenu);
                }}
                className={`p-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer border border-transparent active:scale-95 ${
                  showCaptions ? 'bg-red-600 text-white font-bold shadow-md border-red-500' : 'text-zinc-300 hover:text-white hover:bg-white/10'
                }`}
                title={`Subtitles: ${showCaptions ? 'ON' : 'OFF'} (Left-click to toggle, Right-click for language menu) [c]`}
                aria-label="Toggle Subtitles"
              >
                <div className="relative">
                  <Subtitles className={`w-5 h-5 ${showCaptions ? 'animate-pulse' : ''}`} />
                  <span className="absolute -top-1.5 -right-1.5 bg-zinc-950 text-white text-[8px] px-0.5 rounded font-black border border-white/20 shadow-sm">CC</span>
                </div>
                <span className="text-[10px] font-mono font-bold uppercase">{captionLanguage}</span>
              </button>

              {/* Tooltip for right-click on hover */}
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover/cc:opacity-100 transition-opacity bg-black/80 text-[9px] px-1.5 py-0.5 rounded text-white whitespace-nowrap pointer-events-none border border-white/10 z-50">
                Right-click for Languages
              </div>

              {showCaptionMenu && (
                <div className="absolute bottom-10 right-0 w-64 bg-zinc-900/95 border border-zinc-700 rounded-2xl shadow-2xl p-3 text-xs text-white z-50 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
                    <span className="font-bold text-zinc-300 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Subtitles className="w-4 h-4 text-red-500" /> Subtitles (VTT)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCaptions(!showCaptions)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        showCaptions ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {showCaptions ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  <div className="mb-2">
                    <input
                      type="text"
                      placeholder="Search language..."
                      value={captionSearch}
                      onChange={(e) => setCaptionSearch(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-red-500"
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1 no-scrollbar">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCaptions(false);
                        setShowCaptionMenu(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors flex items-center justify-between cursor-pointer text-zinc-400"
                    >
                      <span>Turn Off Captions</span>
                      {!showCaptions && <Check className="w-3.5 h-3.5 text-red-500" />}
                    </button>

                    {SUBTITLE_LANGUAGES.filter((l) =>
                      !captionSearch ||
                      l.name.toLowerCase().includes(captionSearch.toLowerCase()) ||
                      l.nativeName.toLowerCase().includes(captionSearch.toLowerCase()) ||
                      l.code.toLowerCase().includes(captionSearch.toLowerCase())
                    ).map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleSelectLanguage(lang.code)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors flex items-center justify-between cursor-pointer ${
                          captionLanguage === lang.code && showCaptions ? 'bg-red-500/15 text-red-400 font-bold' : 'text-zinc-200'
                        }`}
                      >
                        <div className="truncate">
                          <div className="font-semibold">{lang.name}</div>
                          <div className="text-[10px] text-zinc-400 truncate">{lang.nativeName}</div>
                        </div>
                        {captionLanguage === lang.code && showCaptions && <Check className="w-4 h-4 text-red-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>










            {/* Toggle Scrolling News Ticker Button */}
{/* Ticker toggle button removed */}












            {/* Snapshot Button in Video Controls */}
            <button
              type="button"
              id="btn-player-snapshot"
              onClick={handleTakeSnapshot}
              className="p-1.5 text-zinc-300 hover:text-white transition-all cursor-pointer active:scale-90 hover:bg-white/10 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              title="Snapshot (s) - Capture current video frame"
              aria-label="Take Snapshot"
            >
              <Camera className="w-5 h-5" />
            </button>

            {/* Picture-in-Picture Toggle */}
            <button
              type="button"
              onClick={togglePiP}
              className={`p-1.5 transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95 ${
                isPiP ? 'text-red-500 font-bold' : 'text-zinc-300 hover:text-white hover:bg-white/10'
              }`}
              title={isPiP ? "Exit Picture-in-Picture" : "Picture in Picture (p)"}
              aria-label="Picture in Picture"
            >
              <PictureInPicture2 className="w-5 h-5" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 text-zinc-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95"
              title={isFullscreen ? "Exit Fullscreen (f)" : "Enter Fullscreen (f)"}
              aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <ReportModal 
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        videoId={videoId || 'unknown'}
        videoTitle={title}
      />

      <VideoInsightsPanel
        isOpen={showAnalyticsPanel}
        onClose={() => setShowAnalyticsPanel(false)}
        videoTitle={title}
        duration={duration}
        currentTime={currentTime}
        likes={likes}
        dislikes={dislikes}
        isLiked={isLiked}
        isDisliked={isDisliked}
        onToggleLike={onToggleLike}
        onToggleDislike={onToggleDislike}
        watchTimeHours={watchTimeHours || 0}
        completionRate={completionRate || 0}
        viewsCount={viewsCount || 0}
      />
    </div>
  );
});
