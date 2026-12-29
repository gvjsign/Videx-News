import React from 'react';
import { 
  Square, 
  CircleDot, 
  Slash, 
  Hexagon, 
  Bookmark, 
  ChevronRight, 
  Folder, 
  Scissors,
  Flame,
  Radio,
  Zap,
  Check,
  Copy,
  Sparkles,
  Layers,
  MapPin
} from 'lucide-react';

export type TickerBadgeShapeId = 
  | 'rectangular'
  | 'pill'
  | 'slanted'
  | 'hexagon'
  | 'ribbon'
  | 'chevron'
  | 'tab'
  | 'notched'
  | 'double-edge';

export type TickerBarStyleId = 
  | 'three-layer' // Recommended for VIDEX NEWS
  | 'double-layer'
  | 'modern-gradient';

export interface TickerBadgeShapeConfig {
  id: TickerBadgeShapeId;
  name: string;
  subtitle: string;
  purpose: string;
  icon: React.ComponentType<{ className?: string }>;
  clipPath?: string;
  className?: string;
  badgeExample: string;
}

export const TICKER_BADGE_SHAPES: TickerBadgeShapeConfig[] = [
  {
    id: 'double-edge',
    name: 'Double Edge Badge',
    subtitle: 'Dual beveled double edge',
    purpose: 'Dual angled edges on left & right with double border broadcast finish.',
    icon: Sparkles,
    badgeExample: 'BREAKING NEWS',
    clipPath: 'polygon(12px 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0% 50%)',
    className: 'border-y-2 border-white/40 shadow-xl'
  },
  {
    id: 'rectangular',
    name: 'Rectangular Badge',
    subtitle: 'Classic TV news label',
    purpose: 'Classic TV news label; bold and clear.',
    icon: Square,
    badgeExample: 'BREAKING NEWS',
    className: 'rounded-none shadow-md border-y border-white/20'
  },
  {
    id: 'pill',
    name: 'Rounded Rectangle / Pill',
    subtitle: 'Sleek modern status tag',
    purpose: 'Ideal for LIVE, EXCLUSIVE and UPDATE tags.',
    icon: CircleDot,
    badgeExample: '● LIVE',
    className: 'rounded-full shadow-md'
  },
  {
    id: 'slanted',
    name: 'Slanted / Parallelogram Badge',
    subtitle: 'Dynamic fast-moving graphics',
    purpose: 'Dynamic, fast-moving breaking news graphics (Recommended for VIDEX NEWS).',
    icon: Slash,
    badgeExample: 'BREAKING',
    clipPath: 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)'
  },
  {
    id: 'hexagon',
    name: 'Angular / Hexagon Badge',
    subtitle: 'Technical broadcast look',
    purpose: 'Modern, technical broadcast appearance.',
    icon: Hexagon,
    badgeExample: 'FLASH NEWS',
    clipPath: 'polygon(10px 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0% 50%)'
  },
  {
    id: 'ribbon',
    name: 'Ribbon / Banner',
    subtitle: 'Folded tail special strap',
    purpose: 'For headlines, special reports and top stories.',
    icon: Bookmark,
    badgeExample: 'TOP STORY',
    clipPath: 'polygon(0% 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 0% 100%, 8px 50%)'
  },
  {
    id: 'chevron',
    name: 'Chevron / Arrow Badge',
    subtitle: 'Suggests movement & direction',
    purpose: 'Suggests movement and direction for scrolling news.',
    icon: ChevronRight,
    badgeExample: 'NEWS UPDATE',
    clipPath: 'polygon(0% 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 0% 100%, 10px 50%)'
  },
  {
    id: 'tab',
    name: 'Tab / Folder Label',
    subtitle: 'Category & region indicator',
    purpose: 'For state, district, city and category labels.',
    icon: Folder,
    badgeExample: 'ANDHRA NEWS',
    className: 'rounded-t-lg rounded-b-none border-b-2 border-amber-300'
  },
  {
    id: 'notched',
    name: 'Notched / Cut-Corner Badge',
    subtitle: 'Premium beveled tech style',
    purpose: 'Premium look for exclusive reports and investigations.',
    icon: Scissors,
    badgeExample: 'EXCLUSIVE',
    clipPath: 'polygon(6px 0%, calc(100% - 6px) 0%, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0% calc(100% - 6px), 0% 6px)'
  }
];

export interface CommonTickerLabelItem {
  name: string;
  purpose: string;
  category: 'Breaking' | 'Live' | 'Headline' | 'Regional' | 'Beat' | 'Special' | 'Commercial' | 'Crawl';
  defaultColor: string;
  textColor?: string;
  isRecommended?: boolean;
}

export const COMMON_TICKER_LABEL_NAMES: CommonTickerLabelItem[] = [
  { name: 'BREAKING NEWS', purpose: 'Urgent major news', category: 'Breaking', defaultColor: 'bg-red-600', textColor: 'text-white', isRecommended: true },
  { name: 'FLASH NEWS', purpose: 'Quick, developing updates', category: 'Breaking', defaultColor: 'bg-rose-600', textColor: 'text-white' },
  { name: 'LIVE', purpose: 'Live broadcast', category: 'Live', defaultColor: 'bg-yellow-400', textColor: 'text-black', isRecommended: true },
  { name: 'NEWS UPDATE', purpose: 'Latest developments', category: 'Headline', defaultColor: 'bg-blue-600', textColor: 'text-white' },
  { name: 'TOP STORY', purpose: 'Main headline', category: 'Headline', defaultColor: 'bg-amber-500', textColor: 'text-black' },
  { name: 'EXCLUSIVE', purpose: 'Exclusive report', category: 'Special', defaultColor: 'bg-red-600', textColor: 'text-white' },
  { name: 'JUST IN', purpose: 'Newly received information', category: 'Breaking', defaultColor: 'bg-emerald-600', textColor: 'text-white' },
  { name: 'BIG NEWS', purpose: 'Major announcement', category: 'Breaking', defaultColor: 'bg-red-700', textColor: 'text-white' },
  { name: 'ALERT', purpose: 'Important public warning', category: 'Breaking', defaultColor: 'bg-red-600', textColor: 'text-white' },
  { name: 'NEWS FLASH', purpose: 'Short urgent bulletin', category: 'Breaking', defaultColor: 'bg-orange-600', textColor: 'text-white' },
  { name: 'HEADLINES', purpose: 'Summary of top stories', category: 'Headline', defaultColor: 'bg-indigo-600', textColor: 'text-white' },
  { name: 'TRENDING NOW', purpose: 'Popular current stories', category: 'Special', defaultColor: 'bg-pink-600', textColor: 'text-white' },
  { name: 'ANDHRA PRADESH', purpose: 'State news', category: 'Regional', defaultColor: 'bg-blue-700', textColor: 'text-white', isRecommended: true },
  { name: 'DISTRICT NEWS', purpose: 'Local news', category: 'Regional', defaultColor: 'bg-cyan-700', textColor: 'text-white' },
  { name: 'POLITICAL NEWS', purpose: 'Politics', category: 'Beat', defaultColor: 'bg-slate-700', textColor: 'text-white' },
  { name: 'SPORTS NEWS', purpose: 'Sports', category: 'Beat', defaultColor: 'bg-green-600', textColor: 'text-white' },
  { name: 'BUSINESS NEWS', purpose: 'Business and markets', category: 'Beat', defaultColor: 'bg-teal-700', textColor: 'text-white' },
  { name: 'WEATHER ALERT', purpose: 'Weather information', category: 'Breaking', defaultColor: 'bg-sky-600', textColor: 'text-white' },
  { name: 'ADVERTISEMENT', purpose: 'Sponsored content', category: 'Commercial', defaultColor: 'bg-zinc-700', textColor: 'text-white' },
  { name: 'SCROLLING TICKER', purpose: 'Continuous news headlines', category: 'Crawl', defaultColor: 'bg-yellow-400', textColor: 'text-black' },
];

export interface GraphicDesignKeyword {
  keyword: string;
  category: string;
  desc: string;
}

export const GRAPHIC_DESIGN_SEARCH_KEYWORDS: GraphicDesignKeyword[] = [
  { keyword: 'Lower Third', category: 'Television & Video', desc: 'Standard TV broadcast banner positioned at bottom of video' },
  { keyword: 'Breaking News Strap', category: 'Television & Video', desc: 'Urgent news headline strap across lower frame' },
  { keyword: 'News Ticker Bar', category: 'Television & Video', desc: 'Horizontal crawling marquee bar for continuous bulletins' },
  { keyword: 'Parallelogram Label', category: 'Shape & Geometry', desc: 'Slanted broadcast badge popular on fast-paced cable news' },
  { keyword: 'Chevron Banner', category: 'Shape & Geometry', desc: 'Arrow-tipped dynamic banner indicating movement' },
  { keyword: 'Slanted Rectangle', category: 'Shape & Geometry', desc: 'Angled news headline strap for sports and breaking updates' },
  { keyword: 'Cut Corner Rectangle', category: 'Shape & Geometry', desc: 'Geometric modern notched badge with beveled corners' },
  { keyword: 'Rounded Pill Badge', category: 'Shape & Geometry', desc: 'Sleek rounded status tag for LIVE, 4K, and EXCLUSIVE alerts' },
  { keyword: 'Hexagon Label', category: 'Shape & Geometry', desc: 'Six-sided high-tech news graphic badge' },
  { keyword: 'Ribbon Banner', category: 'Strap & Ribbon', desc: 'Folded banner with notched tail for top stories and specials' },
  { keyword: 'Angled End Bar', category: 'Strap & Ribbon', desc: 'Headline strap with single angled termination' },
  { keyword: 'Double-Stack Ticker', category: 'Multi-layer Broadcast', desc: 'Two-tier broadcast strap (headline above crawl)' },
  { keyword: 'Animated News Strap', category: 'Motion Graphics', desc: 'Keyframed animated lower third template' },
  { keyword: 'Broadcast Headline Bar', category: 'Multi-layer Broadcast', desc: 'Full-width breaking news strap for televised news' },
  { keyword: 'Scrolling News Crawl', category: 'Multi-layer Broadcast', desc: 'Continuous horizontal text ticker for TV and YouTube feeds' }
];

export interface TickerBadgeProps {
  shapeId: TickerBadgeShapeId;
  label: string;
  bgColor?: string;
  textColor?: string;
  showLiveDot?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const TickerBadge: React.FC<TickerBadgeProps> = ({
  shapeId,
  label,
  bgColor = 'bg-red-600',
  textColor = 'text-white',
  showLiveDot = false,
  className = '',
  size = 'md'
}) => {
  const shape = TICKER_BADGE_SHAPES.find((s) => s.id === shapeId) || TICKER_BADGE_SHAPES[0];

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs sm:text-sm px-3.5 py-1',
    lg: 'text-sm sm:text-base px-4 py-1.5'
  }[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center font-black uppercase tracking-wider select-none shrink-0 transition-transform ${bgColor} ${textColor} ${shape.className || ''} ${sizeClasses} ${className}`}
      style={shape.clipPath ? { clipPath: shape.clipPath } : undefined}
    >
      <div className="flex items-center gap-1.5 relative z-10 px-1">
        {showLiveDot && (
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-300" />
          </span>
        )}
        <span className="drop-shadow-sm font-sans whitespace-nowrap">{label}</span>
      </div>
    </div>
  );
};
