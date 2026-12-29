import React, { useState, useMemo } from 'react';
import { Video } from '../types';
import { LayoutGrid, Search, Filter, Sparkles, Tv, Flame, Tag, Check, RefreshCw, ExternalLink } from 'lucide-react';
import { VideoCard } from './VideoCard';

interface ThumbnailsPageProps {
  videos: Video[];
  onSelectVideo: (video: Video) => void;
  onSelectChannel?: (channelId: string) => void;
  onNavigate?: (section: any) => void;
}

export const ThumbnailsPage: React.FC<ThumbnailsPageProps> = ({
  videos,
  onSelectVideo,
  onSelectChannel,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [gridColumns, setGridColumns] = useState<4 | 3 | 2>(4);

  const categories = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return ['all', ...Array.from(set)];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const matchSearch =
        !searchQuery.trim() ||
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.channelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (video.category && video.category.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCat =
        selectedCategory === 'all' ||
        (video.category && video.category.toLowerCase() === selectedCategory.toLowerCase());

      return matchSearch && matchCat;
    });
  }, [videos, searchQuery, selectedCategory]);

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-zinc-900 via-blue-950 to-zinc-900 text-white border border-blue-900/40 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-600/30">
              <LayoutGrid className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-blue-400">
                Visual Video Gallery
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                HD Video Thumbnails
              </h1>
            </div>
          </div>
          <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
            Browse high-definition video thumbnails, broadcast posters, and telecast previews across all news channels and categories.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 relative z-10">

          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 text-center">
            <div className="text-2xl font-black text-blue-400">{filteredVideos.length}</div>
            <div className="text-[10px] text-zinc-300 font-bold uppercase tracking-wider">Thumbnails</div>
          </div>
        </div>
      </div>

      {/* Search & Toolbar Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
        {/* Search Box */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search video thumbnails..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Column Switcher */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 hidden sm:inline">
            Grid Columns:
          </span>
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <button
              type="button"
              onClick={() => setGridColumns(4)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                gridColumns === 4
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              4 Cols
            </button>
            <button
              type="button"
              onClick={() => setGridColumns(3)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                gridColumns === 3
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              3 Cols
            </button>
            <button
              type="button"
              onClick={() => setGridColumns(2)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                gridColumns === 2
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              2 Cols
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          );
        })}
      </div>

      {/* Thumbnails Grid */}
      {filteredVideos.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl space-y-4">
          <LayoutGrid className="w-12 h-12 text-zinc-400 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">No video thumbnails found</h3>
            <p className="text-xs text-zinc-500">Try adjusting your search keywords or category filters.</p>
          </div>
          <button
            type="button"
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Search & Filters</span>
          </button>
        </div>
      ) : (
        <div
          className={`grid gap-5 ${
            gridColumns === 4
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              : gridColumns === 3
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {filteredVideos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onSelectVideo={onSelectVideo}
              onSelectChannel={onSelectChannel}
            />
          ))}
        </div>
      )}
    </div>
  );
};
