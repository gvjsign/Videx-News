import React, { useRef, useEffect, useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, Radio, Film, Video as VideoIcon, Check, Layers } from 'lucide-react';

export type ContentTypeFilterOption = 'Live' | 'Shorts' | 'Long-form';

export interface ContentTypeConfig {
  id: ContentTypeFilterOption;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export const CONTENT_TYPE_OPTIONS: ContentTypeConfig[] = [
  { id: 'Live', label: 'Live', icon: Radio, color: 'text-red-500 dark:text-red-400' },
  { id: 'Shorts', label: 'Shorts', icon: Film, color: 'text-purple-500 dark:text-purple-400' },
  { id: 'Long-form', label: 'Long-form', icon: VideoIcon, color: 'text-blue-500 dark:text-blue-400' },
];

interface CategoryBarProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedContentTypes?: ContentTypeFilterOption[];
  onToggleContentType?: (type: ContentTypeFilterOption) => void;
  onOpenLocationPopup?: (location?: string) => void;
  activeBrowsingLocation?: string | null;
  onBack?: () => void;
  showBackButton?: boolean;
  hasTicker?: boolean;
  videos?: any[];
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedContentTypes: propSelectedTypes,
  onToggleContentType,
  onOpenLocationPopup,
  activeBrowsingLocation,
  onBack,
  showBackButton,
  hasTicker = false,
  videos = [],
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [selectedContentTypes, setSelectedContentTypes] = useState<ContentTypeFilterOption[]>(() => {
    if (propSelectedTypes && propSelectedTypes.length > 0) return propSelectedTypes;
    try {
      const saved = localStorage.getItem('videx_selected_content_types');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return ['Live', 'Shorts', 'Long-form'];
  });

  useEffect(() => {
    if (propSelectedTypes && propSelectedTypes.length > 0) {
      setSelectedContentTypes(propSelectedTypes);
    }
  }, [propSelectedTypes]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeBtn = scrollContainerRef.current.querySelector(`[data-category="${selectedCategory}"]`) as HTMLElement;
      if (activeBtn) {
        activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [selectedCategory]);

  const handleToggleType = (type: ContentTypeFilterOption) => {
    let next: ContentTypeFilterOption[];
    if (selectedContentTypes.includes(type)) {
      next = selectedContentTypes.filter((t) => t !== type);
      if (next.length === 0) {
        next = ['Live', 'Shorts', 'Long-form'];
      }
    } else {
      next = [...selectedContentTypes, type];
    }
    setSelectedContentTypes(next);
    try {
      localStorage.setItem('videx_selected_content_types', JSON.stringify(next));
    } catch {}
    window.dispatchEvent(new CustomEvent('videx_content_types_changed', { detail: next }));
    onToggleContentType?.(type);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const amount = direction === 'left' ? -250 : 250;
      scrollContainerRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const [readVideoIds, setReadVideoIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_read_video_ids');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      const historySaved = localStorage.getItem('videx_read_history');
      if (historySaved) {
        const parsedHistory = JSON.parse(historySaved);
        if (Array.isArray(parsedHistory)) {
          return parsedHistory.map((h: any) => h.id || h.videoId).filter(Boolean);
        }
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('videx_read_video_ids');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setReadVideoIds(parsed);
        }
      } catch {}
    };
    window.addEventListener('videx_read_history_updated', handleUpdate);
    window.addEventListener('videx_video_opened', handleUpdate);
    return () => {
      window.removeEventListener('videx_read_history_updated', handleUpdate);
      window.removeEventListener('videx_video_opened', handleUpdate);
    };
  }, []);

  const unreadCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!videos || !Array.isArray(videos)) return counts;

    categories.forEach((cat) => {
      if (cat === 'All Categories' || cat === 'All') {
        counts[cat] = videos.filter((v) => !readVideoIds.includes(v.id)).length;
      } else {
        const catVideos = videos.filter(
          (v) => v.category && v.category.trim().toLowerCase() === cat.trim().toLowerCase()
        );
        counts[cat] = catVideos.filter((v) => !readVideoIds.includes(v.id)).length;
      }
    });
    return counts;
  }, [categories, videos, readVideoIds]);

  const filteredCategories = categories;

  return (
    <div 
      className="sticky z-30 bg-zinc-100 dark:bg-zinc-950 backdrop-blur-md py-2 px-4 border-b border-zinc-300 dark:border-zinc-800 transition-all shadow-xs"
      style={{ top: hasTicker ? '105px' : '53px' }}
    >
      <div className="flex items-center gap-2 max-w-full">
        {showBackButton && (
          <button
            onClick={onBack}
            className="flex items-center justify-center w-9.5 h-9.5 rounded-full bg-white dark:bg-zinc-800 shadow-xs border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 shrink-0 transition-colors z-10 cursor-pointer"
            aria-label="Go back"
            id="btn-back-categorybar"
          >
            <ArrowLeft className="w-[23px] h-[23px]" />
          </button>
        )}



        <button
          onClick={() => scroll('left')}
          className="hidden md:flex items-center justify-center w-9.5 h-9.5 rounded-full bg-white dark:bg-zinc-800 shadow-xs border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 shrink-0 transition-colors z-10 cursor-pointer"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-[23px] h-[23px]" />
        </button>

        <div
          ref={scrollContainerRef}
          className="flex items-center gap-2.5 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1.5 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {filteredCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const unreadCount = unreadCounts[cat] || 0;
            return (
              <button
                key={cat}
                data-category={cat}
                onClick={() => {
                  try {
                    localStorage.setItem('videx_selected_category', cat);
                  } catch {}
                  onSelectCategory(cat);
                }}
                className={`flex items-center gap-1.5 ${
                  cat === 'Technology' ? 'px-3 py-1 text-[11px] sm:text-xs scale-90' : 'px-4 py-1.5 text-xs sm:text-sm'
                } rounded-lg font-semibold whitespace-nowrap transition-all duration-150 active:scale-95 shrink-0 select-none cursor-pointer ${
                  isSelected
                    ? 'bg-[#00008B] dark:bg-[#5c7cfa] text-white shadow-xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <span>{cat}</span>
                {unreadCount > 0 && (
                  <span
                    className={`text-xs font-bold transition-colors ${
                      isSelected
                        ? 'text-white/85'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                    title={`${unreadCount} new unread videos available`}
                  >
                    ({unreadCount > 99 ? '99+' : unreadCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => scroll('right')}
          className="hidden md:flex items-center justify-center w-9.5 h-9.5 rounded-full bg-white dark:bg-zinc-800 shadow-xs border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 shrink-0 transition-colors z-10 cursor-pointer"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-[23px] h-[23px]" />
        </button>
      </div>
    </div>
  );
};
