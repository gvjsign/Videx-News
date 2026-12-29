import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { 
  Search, 
  Clock, 
  X, 
  Trash2, 
  ArrowRight, 
  Sparkles, 
  Tv, 
  Video as VideoIcon, 
  CheckCircle, 
  TrendingUp, 
  Hash, 
  Command,
  CornerDownLeft,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { Video, Channel } from '../types';
import { 
  getStoredRecentSearches, 
  persistRecentSearch, 
  removeRecentSearch, 
  clearAllRecentSearches,
  MAX_RECENT_SEARCHES 
} from '../utils/searchUtils';

interface QuickSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => void;
  onSelectVideo?: (video: Video) => void;
  onSelectChannel?: (channelId: string) => void;
  videos?: Video[];
  channels?: Channel[];
}

export const QuickSearchOverlay: React.FC<QuickSearchOverlayProps> = ({
  isOpen,
  onClose,
  onSearch,
  onSelectVideo,
  onSelectChannel,
  videos = [],
  channels = [],
}) => {
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync recent searches on open and upon storage updates
  useEffect(() => {
    if (isOpen) {
      setRecentSearches(getStoredRecentSearches());
      setSelectedIndex(-1);
      // Auto-focus input with a micro-tick to ensure transition completed
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
    } else {
      setQuery('');
      setSelectedIndex(-1);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleStorageUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<string[]>;
      if (customEvent.detail && Array.isArray(customEvent.detail)) {
        setRecentSearches(customEvent.detail.slice(0, MAX_RECENT_SEARCHES));
      } else {
        setRecentSearches(getStoredRecentSearches());
      }
    };

    window.addEventListener('videx_recent_searches_updated', handleStorageUpdate);
    return () => {
      window.removeEventListener('videx_recent_searches_updated', handleStorageUpdate);
    };
  }, []);

  // Compute live suggestions when user types
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const results: Array<{
      id: string;
      type: 'video' | 'channel' | 'category' | 'query';
      title: string;
      subtitle?: string;
      video?: Video;
      channel?: Channel;
      badge?: string;
    }> = [];

    // 1. Channel matches
    channels
      .filter((c) => c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((ch) => {
        results.push({
          id: `channel-${ch.id}`,
          type: 'channel',
          title: ch.name,
          subtitle: `${ch.subscribers} • ${ch.handle}`,
          channel: ch,
          badge: 'Channel',
        });
      });

    // 2. Video title matches
    videos
      .filter((v) => v.title.toLowerCase().includes(q) || v.description?.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((vid) => {
        results.push({
          id: `vid-${vid.id}`,
          type: 'video',
          title: vid.title,
          subtitle: `${vid.channelName} • ${vid.duration || 'Video'}`,
          video: vid,
          badge: vid.isLive ? 'LIVE' : undefined,
        });
      });

    // 3. Fallback direct keyword query
    if (results.length === 0 || !results.some((r) => r.title.toLowerCase() === q)) {
      results.unshift({
        id: `query-${q}`,
        type: 'query',
        title: query.trim(),
        subtitle: 'Search across all Videx News bulletins & broadcasts',
        badge: 'Search',
      });
    }

    return results;
  }, [query, videos, channels]);

  const handleExecuteSearch = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    const updated = persistRecentSearch(trimmed);
    setRecentSearches(updated);
    onSearch(trimmed);
    onClose();
  };

  const handleSelectRecent = (term: string) => {
    handleExecuteSearch(term);
  };

  const handleRemoveRecent = (e: React.MouseEvent, term: string) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = removeRecentSearch(term);
    setRecentSearches(updated);
  };

  const handleClearAll = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = clearAllRecentSearches(false);
    setRecentSearches(updated);
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: 'Personal search history cleared from local storage',
      })
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    const isSearching = Boolean(query.trim());
    const itemCount = isSearching ? suggestions.length : recentSearches.length;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (itemCount > 0) {
        setSelectedIndex((prev) => (prev < itemCount - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (itemCount > 0) {
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : itemCount - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < itemCount) {
        if (isSearching) {
          const item = suggestions[selectedIndex];
          if (item.type === 'video' && item.video && onSelectVideo) {
            persistRecentSearch(item.title);
            onSelectVideo(item.video);
            onClose();
          } else if (item.type === 'channel' && item.channel && onSelectChannel) {
            persistRecentSearch(item.title);
            onSelectChannel(item.channel.id);
            onClose();
          } else {
            handleExecuteSearch(item.title);
          }
        } else {
          handleExecuteSearch(recentSearches[selectedIndex]);
        }
      } else {
        if (query.trim()) {
          handleExecuteSearch(query);
        }
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-start justify-center p-3 sm:p-6 sm:pt-14 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Search"
        >
          {/* Backdrop with smooth blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-md"
          />

          {/* Quick Search Container: Slides down smoothly from top */}
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.98 }}
            transition={{ 
              type: 'spring', 
              damping: 26, 
              stiffness: 340, 
              mass: 0.8 
            }}
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-2xl sm:rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden z-10"
          >
            {/* Top Search Input Bar with 'search-glow' animation */}
            <div className="p-3 sm:p-4 bg-zinc-50/70 dark:bg-zinc-950/60 border-b border-zinc-200 dark:border-zinc-800/80">
              <div 
                className="relative flex items-center bg-white dark:bg-zinc-900 border-2 rounded-2xl transition-all duration-300 animate-search-glow"
              >
                <div className="pl-4 pr-2 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Search className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>

                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(-1);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Quick search news, live channels, telemetry, or topics..."
                  className="w-full py-3.5 sm:py-4 px-2 text-base sm:text-lg font-medium text-zinc-900 dark:text-white bg-transparent focus:outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                  autoComplete="off"
                  spellCheck="false"
                  id="quick-search-input"
                />

                <div className="flex items-center gap-1.5 pr-3 shrink-0">
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        inputRef.current?.focus();
                      }}
                      className="p-1.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                      title="Clear query"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={onClose}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-zinc-500 dark:text-zinc-400 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                    title="Close overlay (Esc)"
                  >
                    <span>ESC</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Content Body: Recent Searches or Live Suggestions */}
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/60">
              {/* When no query is typed: Show Recent Searches list */}
              {!query.trim() && (
                <div className="p-4">
                  <div className="flex items-center justify-between pb-3 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                      <span>Recent Searches</span>
                      {recentSearches.length > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                          {recentSearches.length}/{MAX_RECENT_SEARCHES}
                        </span>
                      )}
                    </span>

                    {recentSearches.length > 0 && (
                      <button
                        id="btn-quicksearch-clear-history"
                        type="button"
                        onClick={handleClearAll}
                        className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-bold px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 border border-red-100 dark:border-red-900/30 transition-all cursor-pointer whitespace-nowrap active:scale-95"
                        title="Clear recent search history from local storage"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Clear Search History</span>
                      </button>
                    )}
                  </div>

                  {recentSearches.length === 0 ? (
                    <div className="py-8 text-center text-zinc-400 dark:text-zinc-500 text-sm flex flex-col items-center justify-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
                        <Clock className="w-5 h-5" />
                      </div>
                      <p className="font-medium">No recent searches</p>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 max-w-xs">
                        Searches you perform will be saved here for instant access (up to {MAX_RECENT_SEARCHES} items).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {recentSearches.map((term, index) => {
                        const isSelected = selectedIndex === index;
                        return (
                          <div
                            key={term}
                            onClick={() => handleSelectRecent(term)}
                            className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-150 group ${
                              isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/80 shadow-xs'
                                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 shrink-0 transition-colors">
                                <Clock className="w-4 h-4" />
                              </div>
                              <span className="font-semibold text-sm truncate">{term}</span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="hidden group-hover:flex items-center gap-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                                Press ↵
                              </span>
                              <button
                                type="button"
                                onClick={(e) => handleRemoveRecent(e, term)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                                title={`Remove "${term}" from history`}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Quick Topics / Trending Tags Bar */}
                  <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/70">
                    <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Suggested Topics</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['Breaking News', 'Live Broadcast', 'Canal Telemetry', 'Bhimavaram Bureau', 'ISRO Space', 'Weather Alert'].map(
                        (topic) => (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => handleExecuteSearch(topic)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-100 hover:bg-blue-50 dark:bg-zinc-800 dark:hover:bg-blue-950/40 text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 border border-zinc-200/80 dark:border-zinc-700/60 transition-all active:scale-95 cursor-pointer"
                          >
                            {topic}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* When query is typed: Live Suggestions and Matches */}
              {Boolean(query.trim()) && (
                <div className="p-2 sm:p-3 space-y-1">
                  {suggestions.map((item, index) => {
                    const isSelected = selectedIndex === index;
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          if (item.type === 'video' && item.video && onSelectVideo) {
                            persistRecentSearch(item.title);
                            onSelectVideo(item.video);
                            onClose();
                          } else if (item.type === 'channel' && item.channel && onSelectChannel) {
                            persistRecentSearch(item.title);
                            onSelectChannel(item.channel.id);
                            onClose();
                          } else {
                            handleExecuteSearch(item.title);
                          }
                        }}
                        className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-150 group ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 border border-blue-200 dark:border-blue-800'
                            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/70 text-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {item.type === 'channel' ? (
                            item.channel?.avatar ? (
                              <img
                                src={item.channel.avatar}
                                alt={item.channel.name}
                                className="w-10 h-10 rounded-full object-cover shrink-0 border border-zinc-200 dark:border-zinc-700"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 shrink-0">
                                <Tv className="w-5 h-5" />
                              </div>
                            )
                          ) : item.type === 'video' ? (
                            item.video ? (
                              <div className="relative w-14 h-9 rounded-md overflow-hidden bg-zinc-800 shrink-0">
                                <img
                                  src={getVideoThumbnail(item.video.thumbnailUrl || item.video.thumbnail)}
                                  onError={handleThumbnailError}
                                  alt={item.title}
                                  className="w-full h-full object-cover"
                                />
                                {item.video.duration && (
                                  <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 bg-black/80 text-[9px] font-mono text-white rounded">
                                    {item.video.duration}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 shrink-0">
                                <VideoIcon className="w-5 h-5" />
                              </div>
                            )
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                              <Search className="w-5 h-5" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-sm truncate">{item.title}</span>
                              {item.badge && (
                                <span
                                  className={`px-1.5 py-0.5 text-[10px] font-black rounded uppercase tracking-wider ${
                                    item.badge === 'LIVE'
                                      ? 'bg-red-600 text-white animate-pulse'
                                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            {item.subtitle && (
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 pl-2 text-zinc-400 group-hover:text-blue-500 dark:group-hover:text-blue-400">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Keyboard Shortcut Guide Footer */}
            <div className="px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/80 border-t border-zinc-200/90 dark:border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 font-medium select-none">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[10px] font-bold shadow-2xs">
                    ↑
                  </kbd>
                  <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[10px] font-bold shadow-2xs">
                    ↓
                  </kbd>
                  <span className="hidden sm:inline">Navigate</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[10px] font-bold shadow-2xs">
                    ↵
                  </kbd>
                  <span className="hidden sm:inline">Select / Search</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[10px] font-bold shadow-2xs">
                    ESC
                  </kbd>
                  <span className="hidden sm:inline">Close</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500">
                <kbd className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-mono text-[10px] font-bold">
                  /
                </kbd>
                <span>Quick Search</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
