import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, Channel, Playlist } from '../types';
import { VideoCard } from './VideoCard';
import { VideoSortDropdown, VideoSortOption } from './VideoSortDropdown';
import { VideoDurationDropdown, VideoDurationOption } from './VideoDurationDropdown';
import { isLiveVideo, isShortVideo, isLongFormVideo, parseDurationSeconds } from '../utils/videoTypeUtils';
import { matchesVideoCategory } from '../utils/categoryFilterUtils';
import { Filter, Layers, Eye, Clock, Star, Bookmark } from 'lucide-react';

function parseViews(views: string | number | undefined, viewsCount?: number): number {
  if (typeof viewsCount === 'number' && viewsCount >= 0) return viewsCount;
  if (typeof views === 'number') return views;
  if (typeof views === 'string') {
    const clean = views.toLowerCase().replace(/views?/g, '').trim();
    if (clean.endsWith('m')) return (parseFloat(clean) || 0) * 1000000;
    if (clean.endsWith('k')) return (parseFloat(clean) || 0) * 1000;
    return parseFloat(clean) || 0;
  }
  return 0;
}

function parseTimestamp(video: Video): number {
  if (typeof video.uploadTimestamp === 'number' && video.uploadTimestamp > 0) return video.uploadTimestamp;
  if (typeof video.timestamp === 'number' && video.timestamp > 0) return video.timestamp;
  if (typeof video.createdAt === 'number' && video.createdAt > 0) return video.createdAt;
  if (typeof video.createdAt === 'string') {
    const t = new Date(video.createdAt).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  return 0;
}

function getRatingScore(video: Video): number {
  if (typeof video.rating === 'number' && !isNaN(video.rating)) {
    return video.rating;
  }
  const likes = typeof video.likes === 'number' ? video.likes : 0;
  const dislikes = typeof video.dislikes === 'number' ? video.dislikes : 0;
  const total = likes + dislikes;
  if (total > 0) {
    const positiveRatio = likes / total;
    return Number((3.0 + positiveRatio * 2.0).toFixed(2));
  }
  const views = parseViews(video.views, video.viewsCount);
  if (views > 0 && likes > 0) {
    const ratio = Math.min(likes / (views * 0.08 || 1), 1);
    return Number((4.0 + ratio * 1.0).toFixed(2));
  }
  if (likes > 0) {
    return Number(Math.min(4.0 + Math.log10(likes + 1) * 0.25, 5.0).toFixed(2));
  }
  return 4.2;
}

const gridContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15, ease: 'easeIn' as const },
  },
};

const gridItemVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.96 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.34,
      delay: Math.min(index, 16) * 0.04,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.97,
    transition: { duration: 0.16, ease: 'easeIn' as const },
  },
};

export interface VideoGridProps {
  videos: Video[];
  channels?: Channel[];
  playlists?: Playlist[];
  onBulkDeleteVideos?: (videoIds: string[]) => void;
  onBulkAddToPlaylist?: (playlistId: string, videoIds: string[]) => void;
  onCreatePlaylist?: (title?: any, description?: any, isPrivate?: any) => void;
  categorySourceVideos?: Video[];
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  onSelectVideo: (video: Video, playlist?: Playlist) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
  onSelectChannel?: (channelId: string) => void;
  onToggleWatchLater?: (video: Video) => void;
  onEditVideo?: (video: Video) => void;
  watchLaterIds?: string[];
  isSidebarOpen?: boolean;
  isLoading?: boolean;
  onOpenLocationPopup?: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  contentTypeFilter?: any;
  onContentTypeChange?: (filter: any) => void;
  onToggleSubscribe?: (channelId: string) => boolean | void;
  onEdit?: (video: Video) => void;
  onDelete?: (video: Video) => void;
  onPublishToggle?: (video: Video) => void;
  onToggleLike?: (video: Video) => void;
  onSwipe?: (direction: 'left' | 'right') => void;
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  videos,
  onSelectVideo,
  onSelectChannel,
  selectedCategory,
  onSelectCategory,
  onToggleWatchLater,
  onEditVideo,
  watchLaterIds,
  isSidebarOpen = true,
  onEdit,
  onDelete,
  onPublishToggle,
  onToggleLike,
  onSwipe,
  searchQuery = ''
}) => {
  const [gridCategoryFilter, setGridCategoryFilter] = useState<string>(
    selectedCategory || 'All'
  );
  const [sortOption, setSortOption] = useState<VideoSortOption>('Most Recent');
  const [durationFilter, setDurationFilter] = useState<VideoDurationOption>('all');
  const [watchLaterOnly, setWatchLaterOnly] = useState<boolean>(false);
  const [activeContentTypes, setActiveContentTypes] = useState<string[]>(() => {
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
    if (selectedCategory) {
      setGridCategoryFilter(selectedCategory === 'All Categories' ? 'All' : selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    const handleTypesChange = (e: any) => {
      if (Array.isArray(e.detail) && e.detail.length > 0) {
        setActiveContentTypes(e.detail);
      }
    };
    window.addEventListener('videx_content_types_changed', handleTypesChange);
    return () => window.removeEventListener('videx_content_types_changed', handleTypesChange);
  }, []);

  // Filter and sort videos based on category dropdown, content types multi-select, search query, watch later, and sort option
  const filteredVideos = useMemo(() => {
    let result = videos;

    // Filter by Watch Later if active
    if (watchLaterOnly && watchLaterIds && watchLaterIds.length > 0) {
      result = result.filter((video) => watchLaterIds.includes(video.id));
    }

    // Filter by Content Types (Live, Shorts, Long-form)
    if (activeContentTypes && activeContentTypes.length > 0 && activeContentTypes.length < 3) {
      result = result.filter((v) => {
        const isLive = isLiveVideo(v);
        const isShort = isShortVideo(v);
        const isLong = !isLive && !isShort;

        if (isLive && activeContentTypes.includes('Live')) return true;
        if (isShort && activeContentTypes.includes('Shorts')) return true;
        if (isLong && activeContentTypes.includes('Long-form')) return true;
        return false;
      });
    }

    if (gridCategoryFilter && gridCategoryFilter !== 'All Categories' && gridCategoryFilter !== 'All') {
      result = result.filter((video) => matchesVideoCategory(video, gridCategoryFilter));
    }

    // Filter by Duration (Short vs Long-form)
    if (durationFilter === 'short') {
      result = result.filter((video) => isShortVideo(video));
    } else if (durationFilter === 'long') {
      result = result.filter((video) => isLongFormVideo(video));
    }

    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const cleanQ = q.replace(/^#+/, '');
      result = result.filter((video) => {
        return (
          video.title.toLowerCase().includes(q) ||
          video.description.toLowerCase().includes(q) ||
          video.channelName.toLowerCase().includes(q) ||
          (video.tags && video.tags.some((tag) => {
            const cleanTag = tag.toLowerCase().replace(/^#+/, '').trim();
            return cleanTag.includes(cleanQ) || cleanQ.includes(cleanTag) || tag.toLowerCase().includes(q);
          }))
        );
      });
    }

    const sorted = [...result];
    if (durationFilter === 'shortest-first' || durationFilter === 'longest-first') {
      sorted.sort((a, b) => {
        const durA = parseDurationSeconds(a);
        const durB = parseDurationSeconds(b);
        if (durA === null && durB === null) return parseTimestamp(b) - parseTimestamp(a);
        if (durA === null) return 1;
        if (durB === null) return -1;
        return durationFilter === 'shortest-first' ? durA - durB : durB - durA;
      });
    } else if (sortOption === 'Highest Rated' || sortOption === 'Popular' || sortOption === 'Most Likes') {
      sorted.sort((a, b) => {
        const scoreB = getRatingScore(b);
        const scoreA = getRatingScore(a);
        if (scoreB !== scoreA) return scoreB - scoreA;
        const diffLikes = (b.likes || 0) - (a.likes || 0);
        if (diffLikes !== 0) return diffLikes;
        return parseViews(b.views, b.viewsCount) - parseViews(a.views, a.viewsCount);
      });
    } else if (sortOption === 'Most Viewed' || sortOption === 'Most Views') {
      sorted.sort((a, b) => {
        const diff = parseViews(b.views, b.viewsCount) - parseViews(a.views, a.viewsCount);
        if (diff !== 0) return diff;
        return parseTimestamp(b) - parseTimestamp(a);
      });
    } else if (sortOption === 'Most Recent' || sortOption === 'Recent' || sortOption === 'Newest') {
      sorted.sort((a, b) => parseTimestamp(b) - parseTimestamp(a));
    } else if (sortOption === 'Oldest') {
      sorted.sort((a, b) => parseTimestamp(a) - parseTimestamp(b));
    }

    return sorted;
  }, [videos, watchLaterOnly, watchLaterIds, activeContentTypes, gridCategoryFilter, durationFilter, searchQuery, sortOption]);

  const [isFadingIn, setIsFadingIn] = useState(false);

  useEffect(() => {
    const handleGlobalRefreshTriggered = () => {
      setIsFadingIn(true);
      const timer = setTimeout(() => setIsFadingIn(false), 800);
      return () => clearTimeout(timer);
    };
    window.addEventListener('videx_global_refresh_triggered', handleGlobalRefreshTriggered);
    return () => window.removeEventListener('videx_global_refresh_triggered', handleGlobalRefreshTriggered);
  }, []);

  const handleSelectSort = (opt: VideoSortOption) => {
    setSortOption(opt);
    if (durationFilter === 'shortest-first' || durationFilter === 'longest-first') {
      setDurationFilter('all');
    }
  };

  return (
    <motion.div 
      className={`space-y-4 w-full transition-opacity duration-700 ${isFadingIn ? 'opacity-20' : 'opacity-100'}`}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(event, info) => {
        if (info.offset.x < -100) {
          onSwipe?.('left');
        } else if (info.offset.x > 100) {
          onSwipe?.('right');
        }
      }}
    >
      {/* VideoGrid Header Bar with Quick Sort UI Filters and Category Filter Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-zinc-100/90 dark:bg-zinc-900/90 rounded-2xl text-xs">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          <span className="font-extrabold text-zinc-900 dark:text-white text-sm">
            News Feed
          </span>
          <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 font-black text-[11px] border border-red-200 dark:border-red-900/60">
            {filteredVideos.length} {filteredVideos.length === 1 ? 'Video' : 'Videos'}
          </span>
        </div>

        {/* UI Filters: Most Recent, Most Viewed, Highest Rated */}
        <div className="flex items-center gap-1 p-1 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 shadow-2xs" id="feed-sort-filters">
          <button
            type="button"
            id="feed-filter-most-recent"
            onClick={() => handleSelectSort('Most Recent')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortOption === 'Most Recent' || sortOption === 'Recent' || sortOption === 'Newest'
                ? 'bg-red-600 text-white shadow-xs scale-[1.02]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-700/60'
            }`}
            title="Sort by Most Recent: Latest broadcasts uploaded first"
          >
            <Clock className={`w-3.5 h-3.5 ${sortOption === 'Most Recent' || sortOption === 'Recent' || sortOption === 'Newest' ? 'text-white' : 'text-emerald-500'}`} />
            <span>Most Recent</span>
          </button>

          <button
            type="button"
            id="feed-filter-most-viewed"
            onClick={() => handleSelectSort('Most Viewed')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortOption === 'Most Viewed' || sortOption === 'Most Views'
                ? 'bg-red-600 text-white shadow-xs scale-[1.02]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-700/60'
            }`}
            title="Sort by Most Viewed: Broadcasts with highest overall view count"
          >
            <Eye className={`w-3.5 h-3.5 ${sortOption === 'Most Viewed' || sortOption === 'Most Views' ? 'text-white' : 'text-blue-500'}`} />
            <span>Most Viewed</span>
          </button>

          <button
            type="button"
            id="feed-filter-highest-rated"
            onClick={() => handleSelectSort('Highest Rated')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortOption === 'Highest Rated' || sortOption === 'Popular' || sortOption === 'Most Likes'
                ? 'bg-red-600 text-white shadow-xs scale-[1.02]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-700/60'
            }`}
            title="Sort by Highest Rated: Top rated videos by user approval & likes"
          >
            <Star className={`w-3.5 h-3.5 ${sortOption === 'Highest Rated' || sortOption === 'Popular' || sortOption === 'Most Likes' ? 'text-amber-300 fill-amber-300' : 'text-amber-500'}`} />
            <span>Highest Rated</span>
          </button>
        </div>

        {/* Sort & Category Controls */}
        <div className="flex items-center gap-2.5 ml-auto flex-wrap">
          {/* Watch Later Filter Button */}
          {watchLaterIds && watchLaterIds.length > 0 && (
            <button
              type="button"
              id="feed-filter-watch-later"
              onClick={() => setWatchLaterOnly((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border shadow-2xs ${
                watchLaterOnly
                  ? 'bg-amber-500 text-black border-amber-400 shadow-xs'
                  : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-700/80 hover:bg-zinc-50 dark:hover:bg-zinc-700/60'
              }`}
              title="Filter videos in your Watch Later list"
            >
              <Bookmark className={`w-3.5 h-3.5 ${watchLaterOnly ? 'fill-black' : 'text-amber-500'}`} />
              <span>Watch Later ({watchLaterIds.length})</span>
            </button>
          )}

          {/* Duration Filter & Sort Dropdown */}
          <VideoDurationDropdown
            value={durationFilter}
            onChange={setDurationFilter}
          />

          {/* Sort Dropdown Component */}
          <VideoSortDropdown
            value={sortOption}
            onChange={handleSelectSort}
          />
        </div>
      </div>

      {/* Video Grid Render */}
      <AnimatePresence mode="wait">
        {filteredVideos.length > 0 ? (
          <motion.div
            key={`${gridCategoryFilter}-${sortOption}-${durationFilter}-${watchLaterOnly}-${activeContentTypes.join(',')}-${searchQuery}`}
            variants={gridContainerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={!isSidebarOpen 
              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 gap-x-8 gap-y-12 sm:gap-x-10 sm:gap-y-14 lg:gap-x-12 lg:gap-y-16 w-full pt-2 pb-12"
              : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-7 sm:gap-x-5 sm:gap-y-8 xl:gap-x-12 xl:gap-y-16 pt-2 pb-12"
            }
          >
            {filteredVideos.map((video, index) => (
              <motion.div
                key={video.id}
                custom={index}
                variants={gridItemVariants}
                layout="position"
                whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.2, ease: 'easeOut' } }}
                className={!isSidebarOpen
                  ? "transform scale-[1.05] sm:scale-[1.08] lg:scale-[1.15] xl:scale-[1.22] 2xl:scale-[1.28] origin-center w-full my-2"
                  : "transform xl:scale-[1.10] xl:origin-center w-full"
                }
              >
                <VideoCard
                  video={video}
                  onSelectVideo={onSelectVideo}
                  onSelectChannel={onSelectChannel}
                  onSelectCategory={onSelectCategory}
                  onToggleWatchLater={onToggleWatchLater}
                  onEditVideo={onEditVideo}
                  isInWatchLater={watchLaterIds?.includes(video.id)}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onPublishToggle={onPublishToggle}
                  onToggleLike={onToggleLike}
                  showActions={true}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="text-center py-16 bg-zinc-900/40 rounded-3xl border border-dashed border-zinc-800 p-8"
          >
            <Filter className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-zinc-200">No videos found</h3>
            <p className="text-sm text-zinc-400 mt-1 max-w-sm mx-auto">
              {watchLaterOnly 
                ? 'No videos in your Watch Later list match current filters.' 
                : `No videos match the selected category "${gridCategoryFilter}" or search query.`}
            </p>
            <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
              {watchLaterOnly && (
                <button
                  type="button"
                  onClick={() => setWatchLaterOnly(false)}
                  className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer shadow-xs"
                >
                  Show All Feed Videos
                </button>
              )}
              {durationFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setDurationFilter('all')}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer shadow-xs"
                >
                  Reset Duration Filter
                </button>
              )}
              <button
                onClick={() => {
                  setGridCategoryFilter('All');
                  setDurationFilter('all');
                  onSelectCategory?.('All');
                }}
                className="bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700 font-semibold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

