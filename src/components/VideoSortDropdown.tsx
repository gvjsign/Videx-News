import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpDown, ChevronDown, Check, Clock, Eye, Star, Flame, ThumbsUp, ArrowDownAZ } from 'lucide-react';

export type VideoSortOption =
  | 'Most Recent'
  | 'Most Viewed'
  | 'Highest Rated'
  | 'Popular'
  | 'Recent'
  | 'Newest'
  | 'Oldest'
  | 'Most Views'
  | 'Most Likes'
  | 'Title (A-Z)';

export interface SortOptionConfig {
  id: 'Most Recent' | 'Most Viewed' | 'Highest Rated';
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SORT_OPTIONS: SortOptionConfig[] = [
  {
    id: 'Most Recent',
    label: 'Most Recent',
    sublabel: 'Newest broadcasts uploaded first',
    icon: Clock,
  },
  {
    id: 'Most Viewed',
    label: 'Most Viewed',
    sublabel: 'Broadcasts with highest overall view count',
    icon: Eye,
  },
  {
    id: 'Highest Rated',
    label: 'Highest Rated',
    sublabel: 'Top rated videos by user approval & likes',
    icon: Star,
  },
];

interface VideoSortDropdownProps {
  value: VideoSortOption;
  onChange: (option: VideoSortOption) => void;
  className?: string;
}

export const VideoSortDropdown: React.FC<VideoSortDropdownProps> = ({
  value,
  onChange,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const normalizedValue: 'Most Recent' | 'Most Viewed' | 'Highest Rated' =
    value === 'Most Viewed' || value === 'Most Views'
      ? 'Most Viewed'
      : value === 'Highest Rated' || value === 'Popular' || value === 'Most Likes'
      ? 'Highest Rated'
      : 'Most Recent';

  const activeOption = SORT_OPTIONS.find((opt) => opt.id === normalizedValue) || SORT_OPTIONS[0];
  const ActiveIcon = activeOption.icon;

  return (
    <div className={`relative ${className}`} ref={dropdownRef} id="video-sort-dropdown-container">
      <button
        id="video-sort-dropdown-button"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex items-center gap-2 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700/80 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-700/80 shadow-2xs transition-all cursor-pointer select-none group"
        title="Sort videos by Most Recent, Most Viewed, or Highest Rated"
      >
        <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 shrink-0" />
        <span className="text-zinc-500 dark:text-zinc-400 font-normal">Sort:</span>
        <span className="font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
          <ActiveIcon
            className={`w-3.5 h-3.5 ${
              activeOption.id === 'Highest Rated'
                ? 'text-amber-500 fill-amber-500'
                : 'text-zinc-700 dark:text-zinc-300'
            }`}
          />
          {activeOption.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-zinc-900 dark:text-white' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          id="video-sort-dropdown-menu"
          role="listbox"
          aria-label="Sort videos options"
          aria-orientation="vertical"
          className="absolute left-0 sm:right-0 sm:left-auto mt-1.5 w-60 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 py-1.5 z-40 animate-in fade-in zoom-in-95 duration-100 overflow-hidden"
        >
          <div className="px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 border-b border-zinc-100 dark:border-zinc-800/80 mb-1">
            Order Videos By
          </div>
          {SORT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = normalizedValue === option.id;
            return (
              <button
                key={option.id}
                id={`sort-option-${option.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                role="option"
                aria-selected={isSelected}
                type="button"
                onClick={() => {
                  onChange(option.id);
                  setIsOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-bold'
                    : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected
                        ? option.id === 'Highest Rated'
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-red-600 dark:text-red-400'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs leading-none font-bold">{option.label}</p>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1 leading-tight truncate">
                      {option.sublabel}
                    </p>
                  </div>
                </div>
                {isSelected && (
                  <Check className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 stroke-[3]" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Screen reader select fallback */}
      <select
        id="video-sort-criteria-select"
        value={normalizedValue}
        onChange={(e) => onChange(e.target.value as VideoSortOption)}
        className="sr-only"
        aria-label="Sort videos criteria"
      >
        <option value="Most Recent">Most Recent</option>
        <option value="Most Viewed">Most Viewed</option>
        <option value="Highest Rated">Highest Rated</option>
      </select>
    </div>
  );
};
