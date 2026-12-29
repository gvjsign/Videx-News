import React, { useState, useMemo } from 'react';
import {
  Video as VideoIcon,
  Search,
  ArrowUpDown,
  ChevronDown,
  MapPin,
  Flame,
  Radio,
  Sparkles,
  Filter,
  X,
  Clock,
  Eye,
} from 'lucide-react';
import { Video, Channel } from '../types';
import { VideoCard } from './VideoCard';
import { isShortVideo } from '../utils/videoTypeUtils';
import { getAllVideos } from '../utils/videoTiers';

interface AllVideosPageProps {
  videos: Video[];
  channels?: Channel[];
  userCountry?: string;
  onSelectVideo: (video: Video) => void;
  onSelectChannel: (channelId: string) => void;
  onToggleWatchLater: (video: Video) => void;
  onToggleReadLater?: (video: Video) => void;
  onEditVideo?: (video: Video) => void;
  onOpenShare?: (video: { title: string; id: string; shareUrl?: string; isGroup?: boolean }) => void;
  watchLaterIds?: string[];
  readLaterIds?: string[];
  onOpenUpload?: (type: 'video' | 'short') => void;
  onOpenLocationPopup?: () => void;
  isSidebarOpen?: boolean;
}

export const AllVideosPage: React.FC<AllVideosPageProps> = ({
  videos,
  channels = [],
  userCountry = 'IN',
  onSelectVideo,
  onSelectChannel,
  onToggleWatchLater,
  onToggleReadLater,
  onEditVideo,
  onOpenShare,
  watchLaterIds = [],
  readLaterIds = [],
  onOpenUpload,
  onOpenLocationPopup,
  isSidebarOpen = true,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [sortOption, setSortOption] = useState<'popular' | 'most_viewed' | 'recent' | 'oldest'>('popular');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // 3. ALL VIDEOS: Videos uploaded by users in the country
  const allCountryVideos = useMemo(() => {
    const countryWide = getAllVideos(videos);
    return countryWide.filter((v) => !isShortVideo(v));
  }, [videos]);

  // Extract available states from all country videos
  const availableStates = useMemo(() => {
    const states = new Set<string>();
    allCountryVideos.forEach((v) => {
      if (v.locationInfo?.state) {
        states.add(v.locationInfo.state);
      }
    });
    return Array.from(states);
  }, [allCountryVideos]);

  // Extract available categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    allCountryVideos.forEach((v) => {
      if (v.category) cats.add(v.category);
    });
    return ['all', ...Array.from(cats)];
  }, [allCountryVideos]);

  // Filtered and sorted videos
  const filteredVideos = useMemo(() => {
    let result = [...allCountryVideos];

    // State filter
    if (selectedState !== 'all') {
      result = result.filter((v) => v.locationInfo?.state === selectedState);
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter((v) => v.category?.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (v) =>
          v.title?.toLowerCase().includes(q) ||
          v.description?.toLowerCase().includes(q) ||
          v.channelName?.toLowerCase().includes(q) ||
          v.tags?.some((t) => t.toLowerCase().includes(q)) ||
          v.locationInfo?.district?.toLowerCase().includes(q) ||
          v.locationInfo?.state?.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (sortOption === 'popular') {
      result.sort((a, b) => {
        const scoreB = (b.likes || 0) * 15 + (b.viewsCount || 0);
        const scoreA = (a.likes || 0) * 15 + (a.viewsCount || 0);
        return scoreB - scoreA;
      });
    } else if (sortOption === 'most_viewed') {
      result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (sortOption === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
    } else {
      // recent
      result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return result;
  }, [allCountryVideos, selectedState, selectedCategory, searchQuery, sortOption]);

  const sortLabels: Record<'popular' | 'most_viewed' | 'recent' | 'oldest', string> = {
    popular: 'Popular',
    most_viewed: 'Most Viewed',
    recent: 'Recent',
    oldest: 'Oldest First',
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-300" id="all-videos-page">
      {/* Country-wide Video Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-950 via-zinc-900 to-indigo-950 text-white p-6 sm:p-8 border border-blue-900/50 shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white flex items-center gap-3">
              <span>All Videos</span>
              <span className="text-sm font-bold px-3 py-1 rounded-full bg-blue-900/60 text-blue-200 border border-blue-700/60">
                {allCountryVideos.length} Videos in Country
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onOpenLocationPopup && (
              <button
                type="button"
                onClick={onOpenLocationPopup}
                className="px-4 py-2.5 rounded-xl bg-zinc-800/90 hover:bg-zinc-700/90 text-zinc-200 text-xs font-bold border border-zinc-700 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <MapPin className="w-4 h-4 text-red-400" />
                <span>Change Region</span>
              </button>
            )}
            {onOpenUpload && (
              <button
                type="button"
                onClick={() => onOpenUpload('video')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/25 flex items-center gap-2 cursor-pointer"
              >
                <Radio className="w-4 h-4" />
                <span>Upload Video</span>
              </button>
            )}
          </div>
        </div>

        {/* State / Region Pill Bar */}
        {availableStates.length > 0 && (
          <div className="relative z-10 flex items-center gap-2 mt-6 pt-6 border-t border-zinc-700/60 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-bold text-zinc-400 shrink-0 flex items-center gap-1.5 mr-1">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              States:
            </span>
            <button
              type="button"
              onClick={() => setSelectedState('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                selectedState === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 border border-zinc-700'
              }`}
            >
              All States ({allCountryVideos.length})
            </button>
            {availableStates.map((state) => {
              const count = allCountryVideos.filter((v) => v.locationInfo?.state === state).length;
              return (
                <button
                  key={state}
                  type="button"
                  onClick={() => setSelectedState(state)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    selectedState === state
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 border border-zinc-700'
                  }`}
                >
                  {state} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-2xs">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search country videos, topics, reporters..."
            className="w-full pl-10 pr-8 py-2 text-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-white placeholder:text-zinc-400 font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick UI Filters: Popular, Most Viewed, Recent */}
        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-2xs" id="all-videos-sort-filters">
          <button
            type="button"
            id="all-videos-filter-popular"
            onClick={() => setSortOption('popular')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortOption === 'popular'
                ? 'bg-blue-600 text-white shadow-xs scale-[1.02]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-700'
            }`}
            title="Sort by Popular: Trending content with high engagement & likes"
          >
            <Flame className={`w-3.5 h-3.5 ${sortOption === 'popular' ? 'text-amber-300 fill-amber-300' : 'text-orange-500'}`} />
            <span>Popular</span>
          </button>

          <button
            type="button"
            id="all-videos-filter-most-viewed"
            onClick={() => setSortOption('most_viewed')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortOption === 'most_viewed'
                ? 'bg-blue-600 text-white shadow-xs scale-[1.02]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-700'
            }`}
            title="Sort by Most Viewed: Broadcasts with highest overall viewership"
          >
            <Eye className={`w-3.5 h-3.5 ${sortOption === 'most_viewed' ? 'text-white' : 'text-blue-500'}`} />
            <span>Most Viewed</span>
          </button>

          <button
            type="button"
            id="all-videos-filter-recent"
            onClick={() => setSortOption('recent')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortOption === 'recent'
                ? 'bg-blue-600 text-white shadow-xs scale-[1.02]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-700'
            }`}
            title="Sort by Recent: Latest uploads and broadcasts"
          >
            <Clock className={`w-3.5 h-3.5 ${sortOption === 'recent' ? 'text-white' : 'text-emerald-500'}`} />
            <span>Recent</span>
          </button>
        </div>

        {/* Sort and Category Filters */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Category Dropdown/Pills */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.filter((c) => c !== 'all').map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Sort Dropdown */}
          <div className="relative">
            <button
              type="button"
              id="btn-all-videos-sort-dropdown"
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-colors shadow-2xs cursor-pointer"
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
                <div className="absolute right-0 mt-1.5 w-44 bg-white dark:bg-zinc-800 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-700 py-1 z-40">
                  {(['popular', 'most_viewed', 'recent', 'oldest'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSortOption(opt);
                        setShowSortDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs font-bold transition-colors cursor-pointer flex items-center justify-between ${
                        sortOption === opt
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                          : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                      }`}
                    >
                      <span>{sortLabels[opt]}</span>
                      {sortOption === opt && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Video Grid */}
      {filteredVideos.length > 0 ? (
        <div className={!isSidebarOpen
          ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8 sm:gap-10 lg:gap-12 w-full pt-2 pb-8"
          : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 w-full"
        }>
          {filteredVideos.map((video) => (
            <div key={video.id} className={!isSidebarOpen ? "transform scale-[1.06] sm:scale-[1.10] lg:scale-[1.18] transition-all duration-300 origin-center w-full" : "w-full"}>
              <VideoCard
                video={video}
                onSelect={() => onSelectVideo(video)}
                onSelectChannel={() => onSelectChannel(video.channelId)}
                onToggleWatchLater={onToggleWatchLater}
                onToggleReadLater={onToggleReadLater}
                onEditVideo={onEditVideo}
                isInWatchLater={watchLaterIds.includes(video.id)}
                isInReadLater={readLaterIds.includes(video.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
            <VideoIcon className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-white">
            {searchQuery ? 'No country videos match your search' : 'No videos found for this filter'}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
            {searchQuery
              ? 'Try searching with a different term or clearing active filters.'
              : 'Try selecting a different state or category filter above.'}
          </p>
          {(searchQuery || selectedCategory !== 'all' || selectedState !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedState('all');
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
