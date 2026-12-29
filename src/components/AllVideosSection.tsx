import React, { useState, useMemo } from 'react';
import {
  Video as VideoIcon,
  Search,
  ArrowUpDown,
  ChevronDown,
  Check,
  X,
} from 'lucide-react';
import { Video } from '../types';
import { VideoCard } from './VideoCard';
import { isShortVideo } from '../utils/videoTypeUtils';

interface AllVideosSectionProps {
  videos: Video[];
  channelName?: string;
  currentChannelId?: string;
  onSelectVideo: (video: Video) => void;
  onSelectChannel: (channelId: string) => void;
  onToggleWatchLater: (video: Video) => void;
  onEditVideo?: (video: Video) => void;
  onOpenShare?: (video: { title: string; id: string; shareUrl?: string; isGroup?: boolean }) => void;
  watchLaterIds?: string[];
  onOpenUpload?: (type: 'video' | 'short') => void;
}

export const AllVideosSection: React.FC<AllVideosSectionProps> = ({
  videos,
  channelName = 'Videx News',
  currentChannelId,
  onSelectVideo,
  onSelectChannel,
  onToggleWatchLater,
  onEditVideo,
  onOpenShare,
  watchLaterIds = [],
  onOpenUpload,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'newest' | 'oldest' | 'popular'>('newest');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'channel'>('all');
  const [contentType, setContentType] = useState<'all' | 'long-form' | 'live' | 'shorts'>('all');

  const nonShorts = useMemo(() => videos.filter(v => !isShortVideo(v)), [videos]);

  // Filtered and sorted videos
  const filteredVideos = useMemo(() => {
    let result = videos.filter((v) => {
      // Content type filter
      if (contentType === 'shorts' && !isShortVideo(v)) return false;
      if (contentType === 'long-form' && isShortVideo(v)) return false;

      // Scope filter: if user toggles to current channel only
      if (scopeFilter === 'channel' && currentChannelId) {
        if (v.channelId !== currentChannelId && v.channelName !== channelName) {
          return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = v.title?.toLowerCase().includes(q);
        const descMatch = v.description?.toLowerCase().includes(q);
        const channelMatch = v.channelName?.toLowerCase().includes(q);
        const tagMatch = v.tags?.some((t) => t.toLowerCase().includes(q));
        if (!titleMatch && !descMatch && !channelMatch && !tagMatch) {
          return false;
        }
      }

      return true;
    });

    const getTime = (v: Video) => {
      if (typeof v.timestamp === 'number') return v.timestamp;
      if (typeof v.timestamp === 'string') {
        const parsed = Date.parse(v.timestamp);
        if (!isNaN(parsed)) return parsed;
      }
      if (typeof v.createdAt === 'number') return v.createdAt;
      if (typeof v.createdAt === 'string') {
        const parsed = Date.parse(v.createdAt);
        if (!isNaN(parsed)) return parsed;
      }
      return 0;
    };

    // Sorting
    return result.sort((a, b) => {
      if (sortOption === 'popular') {
        const viewsA = typeof a.viewsCount === 'number' ? a.viewsCount : 0;
        const viewsB = typeof b.viewsCount === 'number' ? b.viewsCount : 0;
        return viewsB - viewsA;
      }
      if (sortOption === 'oldest') {
        return getTime(a) - getTime(b);
      }
      // default: newest
      return getTime(b) - getTime(a);
    });
  }, [videos, contentType, scopeFilter, currentChannelId, channelName, searchQuery, sortOption]);

  const sortLabels: Record<string, string> = {
    newest: 'Newest First',
    popular: 'Most Viewed',
    oldest: 'Oldest First',
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="all-videos-section">
      {/* Top Header & Search/Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <VideoIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Videx News</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
              {filteredVideos.length} Videos
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Browse all videos, breaking news stories, live streams, investigational documentaries, and broadcasts.
          </p>
        </div>

        {/* Controls: Scope, Search & Sort */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Content Type Filter */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-2xs">
            {(['all', 'long-form', 'shorts'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setContentType(type)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer capitalize ${
                  contentType === type
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {type === 'all' ? 'All' : type === 'long-form' ? 'Videos' : 'Shorts'}
              </button>
            ))}
          </div>
          {/* Scope toggles if channel is known */}
          {currentChannelId && (
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-2xs">
              <button
                type="button"
                onClick={() => setScopeFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  scopeFilter === 'all'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                All India Videos ({nonShorts.length})
              </button>
              <button
                type="button"
                onClick={() => setScopeFilter('channel')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  scopeFilter === 'channel'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {channelName} Only
              </button>
            </div>
          )}

          {/* Search Box */}
          <div className="relative min-w-[200px] sm:min-w-[260px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos, topics, reporters..."
              className="w-full pl-9 pr-8 py-2 text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-white placeholder:text-zinc-400 font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <button
              type="button"
              id="btn-all-videos-sort"
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-colors shadow-2xs cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500" />
              <span>{sortLabels[sortOption]}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showSortDropdown && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowSortDropdown(false)}
                />
                <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow-xl py-1 z-40 animate-in fade-in zoom-in-95 duration-150">
                  {(['newest', 'popular', 'oldest'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSortOption(opt);
                        setShowSortDropdown(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-left transition-colors cursor-pointer ${
                        sortOption === opt
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                          : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700/50'
                      }`}
                    >
                      <span>{sortLabels[opt]}</span>
                      {sortOption === opt && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Videos Grid */}
      {filteredVideos.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-8">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
            <Search className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">No videos found</p>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            {searchQuery
              ? `No videos match "${searchQuery}". Try a different search term or clear the search.`
              : 'No videos available.'}
          </p>
          {(searchQuery || scopeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setScopeFilter('all');
              }}
              className="mt-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
          {filteredVideos.map((v) => (
            <VideoCard
              key={v.id}
              video={v}
              onSelectVideo={onSelectVideo}
              onSelectChannel={onSelectChannel}
              onToggleWatchLater={onToggleWatchLater}
              onEditVideo={onEditVideo}
              isInWatchLater={watchLaterIds.includes(v.id)}
              isChannelPage={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};
