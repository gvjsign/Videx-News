import React, { useState, useRef, useEffect } from 'react';
import { Timer, ChevronDown, Check, Layers, Zap, Film, ArrowUpNarrowWide, ArrowDownWideNarrow } from 'lucide-react';

export type VideoDurationOption =
  | 'all'
  | 'short'
  | 'long'
  | 'shortest-first'
  | 'longest-first';

export interface DurationOptionConfig {
  id: VideoDurationOption;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const DURATION_OPTIONS: DurationOptionConfig[] = [
  {
    id: 'all',
    label: 'All Durations',
    sublabel: 'Show short and long-form videos',
    icon: Layers,
  },
  {
    id: 'short',
    label: 'Short Videos',
    sublabel: 'Shorts & clips up to 1 minute',
    icon: Zap,
  },
  {
    id: 'long',
    label: 'Long-form Videos',
    sublabel: 'Full broadcasts & in-depth reports',
    icon: Film,
  },
  {
    id: 'shortest-first',
    label: 'Shortest First',
    sublabel: 'Sort from shortest to longest duration',
    icon: ArrowUpNarrowWide,
  },
  {
    id: 'longest-first',
    label: 'Longest First',
    sublabel: 'Sort from longest to shortest duration',
    icon: ArrowDownWideNarrow,
  },
];

interface VideoDurationDropdownProps {
  value: VideoDurationOption;
  onChange: (option: VideoDurationOption) => void;
  className?: string;
}

export const VideoDurationDropdown: React.FC<VideoDurationDropdownProps> = ({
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

  const activeOption = DURATION_OPTIONS.find((opt) => opt.id === value) || DURATION_OPTIONS[0];
  const ActiveIcon = activeOption.icon;
  const isActiveFilter = value !== 'all';

  return (
    <div className={`relative ${className}`} ref={dropdownRef} id="video-duration-dropdown-container">
      <button
        id="video-duration-dropdown-button"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border shadow-2xs transition-all cursor-pointer select-none group ${
          isActiveFilter
            ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/80 hover:bg-red-100/80 dark:hover:bg-red-950/60'
            : 'bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700/80 text-zinc-700 dark:text-zinc-200 border-zinc-200/80 dark:border-zinc-700/80'
        }`}
        title="Filter or sort videos by duration (short vs long-form)"
      >
        <Timer
          className={`w-3.5 h-3.5 shrink-0 ${
            isActiveFilter
              ? 'text-red-600 dark:text-red-400'
              : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200'
          }`}
        />
        <span className="text-zinc-500 dark:text-zinc-400 font-normal">Duration:</span>
        <span
          className={`font-bold flex items-center gap-1.5 ${
            isActiveFilter ? 'text-red-700 dark:text-red-300' : 'text-zinc-900 dark:text-white'
          }`}
        >
          <ActiveIcon className="w-3.5 h-3.5 shrink-0" />
          {activeOption.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            isActiveFilter ? 'text-red-500 dark:text-red-400' : 'text-zinc-500'
          } ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          id="video-duration-dropdown-menu"
          role="listbox"
          aria-label="Duration filter and sort options"
          aria-orientation="vertical"
          className="absolute left-0 sm:right-0 sm:left-auto mt-1.5 w-64 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 py-1.5 z-40 animate-in fade-in zoom-in-95 duration-100 overflow-hidden"
        >
          <div className="px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 border-b border-zinc-100 dark:border-zinc-800/80 mb-1">
            Filter &amp; Sort by Duration
          </div>
          {DURATION_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = value === option.id;
            return (
              <button
                key={option.id}
                id={`duration-option-${option.id}`}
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
                        ? 'text-red-600 dark:text-red-400'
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
        id="video-duration-criteria-select"
        value={value}
        onChange={(e) => onChange(e.target.value as VideoDurationOption)}
        className="sr-only"
        aria-label="Filter or sort videos by duration"
      >
        {DURATION_OPTIONS.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};
