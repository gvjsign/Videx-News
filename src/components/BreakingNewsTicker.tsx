import React, { useState, useEffect } from 'react';
import { Play, Pause, Flame, Clock, Radio } from 'lucide-react';
import { BreakingNewsItem } from '../types';

export interface BreakingNewsTickerProps {
  newsItems?: BreakingNewsItem[];
  className?: string;
  style?: React.CSSProperties;
  channelBgColor?: string;
  isFullscreen?: boolean;
  hideBadge?: boolean;
  badgeName?: string;
  onSelectItem?: (item: BreakingNewsItem) => void;
}

const TICKER_COLORS = [
  'text-red-400',
  'text-amber-300',
  'text-cyan-300',
  'text-emerald-300',
  'text-violet-300',
  'text-rose-300',
  'text-fuchsia-300',
  'text-sky-300',
  'text-yellow-300'
];

export const BreakingNewsTicker: React.FC<BreakingNewsTickerProps> = ({
  newsItems = [],
  className,
  style,
  channelBgColor,
  isFullscreen = false,
  hideBadge = false,
  badgeName = 'BREAKING NEWS',
  onSelectItem
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tickerConfig, setTickerConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('videx_ticker_config');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      slotCount: 9,
      col1Bg: '#dc2626',
      col2Bg: '#1e3a8a',
      col3Bg: '#09090b',
      badgeName: 'BREAKING NEWS',
      tickerDuration: 35,
      tickerFontSize: 'base'
    };
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleConfigChange = (e: any) => {
      if (e.detail) setTickerConfig(e.detail);
    };
    window.addEventListener('videx_ticker_config_changed', handleConfigChange);
    return () => window.removeEventListener('videx_ticker_config_changed', handleConfigChange);
  }, []);

  const defaultItems: BreakingNewsItem[] = [
    {
      id: 'bn-1',
      headline: 'GLOBAL DISPATCH: World Economic Summit ratifies multi-billion dollar clean energy transition framework across 140 nations.',
      timestamp: 'Just now',
      urgency: 'critical',
      category: 'International'
    },
    {
      id: 'bn-2',
      headline: 'TECH HORIZON: Quantum computing infrastructure milestone achieved with 99.99% fault-tolerant qubit stability.',
      timestamp: '15m ago',
      urgency: 'trending',
      category: 'Technology'
    },
    {
      id: 'bn-3',
      headline: 'HEALTH BULLETIN: Global medical research coalition announces advanced universal vaccine platform for respiratory immunity.',
      timestamp: '32m ago',
      urgency: 'normal',
      category: 'Health'
    },
    {
      id: 'bn-4',
      headline: 'CLIMATE ACTION: Renewable hydrogen corridors operational across major shipping ports, cutting carbon emissions by 45%.',
      timestamp: '1h ago',
      urgency: 'trending',
      category: 'Environment'
    },
    {
      id: 'bn-5',
      headline: 'FINANCIAL MARKETS: Cross-border digital currency settlement network expands to 50 central banks worldwide.',
      timestamp: '2h ago',
      urgency: 'normal',
      category: 'Finance'
    },
    {
      id: 'bn-6',
      headline: 'AEROSPACE UPDATE: Next-generation commercial supersonic passenger jet completes successful maiden test flight.',
      timestamp: '3h ago',
      urgency: 'critical',
      category: 'Science'
    },
    {
      id: 'bn-7',
      headline: 'AGRICULTURE & FOOD: Smart satellite telemetry boosts regional crop yield forecasts by 22% this fiscal season.',
      timestamp: '4h ago',
      urgency: 'normal',
      category: 'Agriculture'
    },
    {
      id: 'bn-8',
      headline: 'EDUCATION & SKILLS: National AI literacy initiative reaches 10 million students with specialized coding bootcamps.',
      timestamp: '5h ago',
      urgency: 'trending',
      category: 'Education'
    },
    {
      id: 'bn-9',
      headline: 'INFRASTRUCTURE: High-speed magnetic levitation transport corridor connects major economic hubs in record time.',
      timestamp: '6h ago',
      urgency: 'normal',
      category: 'Infrastructure'
    }
  ];

  const rawItems = newsItems && newsItems.length > 0 ? newsItems : defaultItems;
  const slotCount = tickerConfig.slotCount || 9;
  const tickerItems = rawItems.slice(0, slotCount);

  const dayShort = currentDate.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dayNum = currentDate.getDate();
  const monthShort = currentDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const timeStr = currentDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  const slantAngle = 20;
  const col1Bg = tickerConfig.col1Bg || '#dc2626'; // Broadcast Red
  const col2Bg = tickerConfig.col2Bg || '#1e3a8a'; // Royal Blue
  const col3Bg = channelBgColor || tickerConfig.col3Bg || '#09090b'; // Dark Slate / Custom
  const activeBadgeName = tickerConfig.badgeName || badgeName || 'BREAKING NEWS';
  const animationDuration = `${tickerConfig.tickerDuration || 35}s`;
  const fontSizeClass = 
    tickerConfig.tickerFontSize === 'sm' ? 'text-xs' :
    tickerConfig.tickerFontSize === 'lg' ? 'text-base' :
    tickerConfig.tickerFontSize === 'xl' ? 'text-lg' : 'text-sm';

  return (
    <section 
      aria-label="Videx News Ticker"
      className={className || "w-full text-white border-0 transition-colors select-none overflow-hidden shadow-2xl"}
      style={{
        ...(style || {}),
        ...(channelBgColor ? { backgroundColor: channelBgColor } : {})
      }}
      id="breaking-news-ticker-bar"
    >
      {/* THREE SLANTED COLUMNS & DYNAMIC SLOTS */}
      <div className={`relative flex items-stretch ${isFullscreen ? 'h-16 sm:h-18' : 'h-14 sm:h-16'} w-full transition-all overflow-hidden select-none`}>
        
        {/* COLUMN 1: Slanted Ticker Badge */}
        {!hideBadge && (
          <div className="relative z-30 shrink-0 flex items-center group/col1 transition-all duration-300">
            <div
              className="absolute inset-0 shadow-lg"
              style={{
                background: col1Bg,
                clipPath: `polygon(0% 0%, calc(100% - ${slantAngle}px) 0%, 100% 50%, calc(100% - ${slantAngle}px) 100%, 0% 100%)`,
              }}
            />
            <div className="relative z-20 pl-3.5 pr-6 py-0.5 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-300 fill-current animate-pulse" />
              <span className="font-black text-xs tracking-wider uppercase text-white whitespace-nowrap drop-shadow-sm">
                {activeBadgeName}
              </span>
            </div>
          </div>
        )}

        {/* COLUMN 2: Slanted Date, Time & LIVE Column */}
        <div
          className="relative z-20 shrink-0 flex items-center group/col2 transition-all duration-300"
          style={{ marginLeft: hideBadge ? '0px' : `-${slantAngle - 1}px` }}
        >
          <div
            className="absolute inset-0 shadow-xl"
            style={{
              background: col2Bg,
              clipPath: hideBadge 
                ? `polygon(0% 0%, calc(100% - ${slantAngle}px) 0%, 100% 50%, calc(100% - ${slantAngle}px) 100%, 0% 100%)`
                : `polygon(${slantAngle}px 0%, calc(100% - ${slantAngle}px) 0%, 100% 50%, calc(100% - ${slantAngle}px) 100%, ${slantAngle}px 100%, 0% 50%)`,
            }}
          />
          <div className={`relative z-20 ${hideBadge ? 'pl-3.5' : 'pl-5'} pr-6 py-0.5 flex items-center gap-2 text-white whitespace-nowrap`}>
            <span className="font-extrabold text-xs font-mono tracking-wider text-amber-200 uppercase">
              {dayShort}
            </span>
            <span className="h-3 w-px bg-white/40" />
            <span className="font-extrabold text-xs font-mono tracking-wider text-white">
              {dayNum} {monthShort}
            </span>
            <span className="h-3 w-px bg-white/40 hidden sm:inline-block" />
            <div className="hidden sm:flex items-center gap-1 text-cyan-300 font-mono font-extrabold text-xs">
              <Clock className="w-3 h-3 text-cyan-300 shrink-0" />
              <span>{timeStr}</span>
            </div>
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-400 text-blue-950 uppercase ml-1 shadow-xs">
              LIVE
            </span>
          </div>
        </div>

        {/* COLUMN 3: Scrolling News Feed Track with Dynamic Color Slots */}
        <div
          className="relative z-10 flex-1 flex items-center overflow-hidden"
          style={{ marginLeft: `-${slantAngle - 1}px` }}
        >
          <div
            className="absolute inset-0 shadow-inner"
            style={{
              background: col3Bg,
              clipPath: `polygon(${slantAngle}px 0%, 100% 0%, 100% 100%, ${slantAngle}px 100%, 0% 50%)`,
            }}
          />

          <div className={`relative z-20 pl-6 pr-4 flex-1 overflow-hidden h-full flex items-center news-ticker-container ${isFullscreen ? '' : 'pause-on-hover'} ${isPaused ? 'paused' : ''}`}>
            <button 
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              className="mr-3 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0 cursor-pointer"
              title={isPaused ? "Resume Ticker" : "Pause Ticker"}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            <div
              className="news-ticker-track flex items-center gap-16 cursor-pointer"
              style={{ animationDuration }}
            >
              {tickerItems.map((item, idx) => {
                const isUrgent = item.urgency === 'critical';
                const colorClass = TICKER_COLORS[idx % TICKER_COLORS.length];

                return (
                  <div
                    key={`${item.id}-${idx}`}
                    onClick={() => onSelectItem?.(item)}
                    className="group flex items-center gap-3 shrink-0 px-3 py-1 rounded transition-all hover:bg-white/10 cursor-pointer"
                    title="Click to view news story"
                  >
                    {isUrgent && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-600 text-white shadow-xs border border-red-400 animate-pulse flex items-center gap-1 shrink-0">
                        <Flame className="w-2.5 h-2.5" />
                        <span>SLOT #{idx + 1}</span>
                      </span>
                    )}

                    <span className={`font-bold tracking-normal flex items-center gap-1.5 transition-colors leading-normal select-none ${colorClass} ${fontSizeClass} group-hover:underline underline-offset-2`}
                    style={{ lineHeight: 1.3 }}
                    >
                      {item.headline}
                    </span>

                    <span className="whitespace-nowrap font-black text-[11px] px-2 py-0.5 rounded bg-amber-400 text-blue-950 shadow-xs border border-amber-300 inline-flex items-center gap-1 shrink-0 select-none">
                      <Clock className="w-3 h-3 text-blue-950 shrink-0" />
                      <span>{item.timestamp || 'Just now'}</span>
                    </span>


                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
