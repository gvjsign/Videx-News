import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check, X, MapPin } from 'lucide-react';

export interface SearchableCityDropdownProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  cities: string[];
  allLabel?: string;
  optionSuffix?: string;
  placeholder?: string;
  ariaLabel?: string;
  title?: string;
  disabled?: boolean;
  variant?: 'compact' | 'default';
  align?: 'left' | 'right';
  className?: string;
  emptyHint?: string;
  maxVisibleOptions?: number;
}

export const SearchableCityDropdown: React.FC<SearchableCityDropdownProps> = ({
  id,
  value,
  onChange,
  cities,
  allLabel = 'All Cities',
  optionSuffix = '',
  placeholder = 'Search city or locality...',
  ariaLabel = 'Filter by City',
  title,
  disabled = false,
  variant = 'default',
  align = 'left',
  className = '',
  emptyHint = 'No matching locations found.',
  maxVisibleOptions = 150,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredCities = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return cities;
    // Prioritize prefix matches, then substring matches
    const prefix: string[] = [];
    const substring: string[] = [];
    for (let i = 0; i < cities.length; i++) {
      const city = cities[i];
      const lower = city.toLowerCase();
      if (lower.startsWith(query)) {
        prefix.push(city);
      } else if (lower.includes(query)) {
        substring.push(city);
      }
    }
    return [...prefix, ...substring];
  }, [cities, searchTerm]);

  const showAllOption = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;
    return allLabel.toLowerCase().includes(query) || 'all'.includes(query);
  }, [searchTerm, allLabel]);

  const visibleCities = useMemo(() => {
    return filteredCities.slice(0, maxVisibleOptions);
  }, [filteredCities, maxVisibleOptions]);

  const hasMoreResults = filteredCities.length > maxVisibleOptions;

  // Flat list of selectable values for keyboard navigation
  const selectableValues = useMemo(() => {
    const list: string[] = [];
    if (showAllOption) list.push('all');
    for (const city of visibleCities) {
      list.push(city);
    }
    return list;
  }, [showAllOption, visibleCities]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchTerm, isOpen]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpen]);

  // Scroll highlighted option into view during keyboard navigation
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-index="${highlightedIndex}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleClose = (restoreFocus = false) => {
    setIsOpen(false);
    setSearchTerm('');
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  };

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    handleClose(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      handleClose(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (selectableValues.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % selectableValues.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (selectableValues.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + selectableValues.length) % selectableValues.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const targetVal = selectableValues[highlightedIndex];
      if (targetVal !== undefined) {
        handleSelect(targetVal);
      }
    }
  };

  const isSelected = value !== 'all' && Boolean(value);
  const displayLabel = isSelected ? `${value}${optionSuffix}` : allLabel;
  const resolvedTitle = title ?? `City: ${isSelected ? value : allLabel}`;

  const isCompact = variant === 'compact';

  const triggerClasses = isCompact
    ? `flex items-center justify-between gap-1 bg-white/90 dark:bg-zinc-900/90 rounded-xl pl-2 sm:pl-2.5 pr-1.5 sm:pr-2 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer transition-all shadow-xs border max-w-[105px] xs:max-w-[120px] sm:max-w-[145px] ${
        disabled
          ? 'opacity-50 cursor-not-allowed border-zinc-200 dark:border-zinc-800 text-zinc-400'
          : isSelected
          ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40 font-black ring-1 ring-blue-500/30'
          : 'border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white hover:border-zinc-400 dark:hover:border-zinc-600'
      }`
    : `w-full h-10 flex items-center justify-between gap-2 pl-9 pr-3 py-1.5 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-2xs border ${
        disabled
          ? 'bg-zinc-100 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800 text-zinc-400 cursor-not-allowed'
          : isSelected
          ? 'bg-blue-50/90 dark:bg-blue-950/50 border-blue-400 dark:border-blue-600 text-blue-950 dark:text-blue-100 cursor-pointer'
          : 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/80 text-blue-950 dark:text-blue-100 hover:border-blue-400 dark:hover:border-blue-600 cursor-pointer'
      }`;

  return (
    <div
      ref={containerRef}
      className={`relative ${isCompact ? 'inline-block' : 'w-full'} ${className}`}
      onKeyDown={handleKeyDown}
    >
      {!isCompact && (
        <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title={resolvedTitle}
        onClick={() => {
          if (!disabled) {
            setIsOpen((prev) => {
              if (prev) setSearchTerm('');
              return !prev;
            });
          }
        }}
        className={triggerClasses}
      >
        <span className="truncate text-left">{displayLabel}</span>
        <ChevronDown
          className={`${isCompact ? 'w-3 h-3' : 'w-4 h-4'} shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          } ${isCompact ? 'text-zinc-500 dark:text-zinc-400' : 'text-blue-500 dark:text-blue-400'}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-full mt-1.5 z-[120] w-64 sm:w-72 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Sticky Quick-Search Input */}
          <div className="p-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/90">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                id={id ? `${id}-search` : undefined}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={placeholder}
                aria-label="Search cities"
                className="w-full pl-8 pr-7 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear city search"
                  className="absolute right-1.5 p-0.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="mt-1 px-1 flex items-center justify-between text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
              <span>
                {searchTerm.trim()
                  ? `${filteredCities.length} of ${cities.length} matches`
                  : `${cities.length} location${cities.length === 1 ? '' : 's'}`}
              </span>
              {isSelected && (
                <button
                  type="button"
                  onClick={() => handleSelect('all')}
                  className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Options List */}
          <div
            ref={listRef}
            className="max-h-60 overflow-y-auto py-1 divide-y divide-zinc-100/70 dark:divide-zinc-800/50 scrollbar-thin"
          >
            {showAllOption && (
              <button
                type="button"
                role="option"
                aria-selected={value === 'all'}
                data-option-index={0}
                onMouseEnter={() => setHighlightedIndex(0)}
                onClick={() => handleSelect('all')}
                className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  highlightedIndex === 0
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-200'
                    : value === 'all'
                    ? 'bg-zinc-50 dark:bg-zinc-800/60 text-zinc-900 dark:text-white'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                }`}
              >
                <span className="font-bold truncate">{allLabel}</span>
                {value === 'all' && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
              </button>
            )}

            {visibleCities.length === 0 ? (
              <div className="px-3 py-6 text-center space-y-2">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {emptyHint}
                </p>
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      searchInputRef.current?.focus();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[11px] font-bold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              <>
                {visibleCities.map((city, idx) => {
                  const optionIdx = showAllOption ? idx + 1 : idx;
                  const isActive = value.toLowerCase() === city.toLowerCase();
                  const isHighlighted = highlightedIndex === optionIdx;
                  return (
                    <button
                      key={city}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-option-index={optionIdx}
                      onMouseEnter={() => setHighlightedIndex(optionIdx)}
                      onClick={() => handleSelect(city)}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-200'
                          : isActive
                          ? 'bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-bold'
                          : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <span className="truncate font-medium">
                        {city}
                        {optionSuffix && (
                          <span className="text-zinc-400 dark:text-zinc-500 font-normal">
                            {optionSuffix}
                          </span>
                        )}
                      </span>
                      {isActive && (
                        <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
                {hasMoreResults && (
                  <div className="px-3 py-2 text-[10px] text-center font-medium text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950/60">
                    Showing top {maxVisibleOptions} of {filteredCities.length} matches — type to narrow down
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
