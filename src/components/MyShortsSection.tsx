import React, { useState, useMemo, useRef } from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  Sparkles,
  Plus,
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  Heart,
  Share2,
  Check,
  Search,
  ArrowUpDown,
  ChevronDown,
} from 'lucide-react';
import { ShortVideo } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface MyShortsSectionProps {
  shorts: ShortVideo[];
  channelName?: string;
  title?: string;
  description?: string;
  showCreateButton?: boolean;
  onOpenUpload?: (type: 'video' | 'short') => void;
  onSelectShort?: (short: ShortVideo) => void;
}

export const MyShortsSection: React.FC<MyShortsSectionProps> = ({
  shorts,
  channelName = 'My Channel',
  title = 'Channel Shorts',
  description,
  showCreateButton = false,
  onOpenUpload,
  onSelectShort,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'newest' | 'popular' | 'likes'>('newest');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [selectedShort, setSelectedShort] = useState<ShortVideo | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [likedShortIds, setLikedShortIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const filteredAndSortedShorts = useMemo(() => {
    let result = shorts.filter((s) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        (s.musicTitle && s.musicTitle.toLowerCase().includes(q))
      );
    });

    return result.sort((a, b) => {
      if (sortOption === 'popular') {
        return (b.likes * 12 + b.commentsCount * 5) - (a.likes * 12 + a.commentsCount * 5);
      }
      if (sortOption === 'likes') {
        return b.likes - a.likes;
      }
      return 0; // Default newest order (already sorted by newest)
    });
  }, [shorts, searchQuery, sortOption]);

  const handleOpenShort = (short: ShortVideo) => {
    setSelectedShort(short);
    setIsPlaying(true);
    if (onSelectShort) {
      onSelectShort(short);
    }
  };

  const handleCloseModal = () => {
    setSelectedShort(null);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const toggleLike = (shortId: string) => {
    setLikedShortIds((prev) => ({
      ...prev,
      [shortId]: !prev[shortId],
    }));
  };

  const handleCopyLink = (short: ShortVideo, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(window.location.origin + `?short=${short.id}`);
    setCopiedId(short.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6" id="my-shorts-container">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-600/15 text-purple-600 dark:bg-purple-500/25 dark:text-purple-400 flex items-center justify-center shadow-2xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <span>{title}</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800">
                    {shorts.length}
                  </span>
                </h2>
                {/* Create Short CTA */}
                {showCreateButton && onOpenUpload && (
                  <button
                    onClick={() => onOpenUpload('short')}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    id="btn-create-my-short"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Short</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {description || `Browse vertical bite-sized news flashes and short-form videos from ${channelName}.`}
              </p>
            </div>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {shorts.length > 0 && (
            <button
              type="button"
              id="btn-section-play-all-channel-shorts"
              onClick={() => {
                const targetCId = shorts[0]?.channelId || channelName;
                window.dispatchEvent(
                  new CustomEvent('videx_play_all_channel_shorts', {
                    detail: { channelId: targetCId, channelName },
                  })
                );
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              title={`Play all ${shorts.length} shorts of ${channelName} in continuous player`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play all shorts of the channel</span>
            </button>
          )}

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search shorts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-red-500 w-36 sm:w-48"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 text-xs"
              >
                ×
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors shadow-xs cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
              <span>
                {sortOption === 'newest'
                  ? 'Newest'
                  : sortOption === 'popular'
                  ? 'Most Viewed'
                  : 'Most Liked'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {showSortDropdown && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowSortDropdown(false)}
                />
                <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow-xl py-1 z-40 overflow-hidden text-xs">
                  <button
                    onClick={() => {
                      setSortOption('newest');
                      setShowSortDropdown(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center justify-between cursor-pointer ${
                      sortOption === 'newest'
                        ? 'bg-red-50 dark:bg-red-950/40 text-red-600 font-bold'
                        : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700/50'
                    }`}
                  >
                    <span>Newest</span>
                    {sortOption === 'newest' && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => {
                      setSortOption('popular');
                      setShowSortDropdown(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center justify-between cursor-pointer ${
                      sortOption === 'popular'
                        ? 'bg-red-50 dark:bg-red-950/40 text-red-600 font-bold'
                        : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700/50'
                    }`}
                  >
                    <span>Most Viewed</span>
                    {sortOption === 'popular' && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => {
                      setSortOption('likes');
                      setShowSortDropdown(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center justify-between cursor-pointer ${
                      sortOption === 'likes'
                        ? 'bg-red-50 dark:bg-red-950/40 text-red-600 font-bold'
                        : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700/50'
                    }`}
                  >
                    <span>Most Liked</span>
                    {sortOption === 'likes' && <Check className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Shorts Grid */}
      {filteredAndSortedShorts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAndSortedShorts.map((short) => {
            const isLiked = likedShortIds[short.id] ?? short.isLiked;
            const likesDisplay = short.likes + (isLiked && !short.isLiked ? 1 : !isLiked && short.isLiked ? -1 : 0);

            return (
              <div
                key={short.id}
                onClick={() => handleOpenShort(short)}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-zinc-900 cursor-pointer shadow-md hover:shadow-2xl transition-all duration-200 border border-zinc-200/50 dark:border-zinc-800"
              >
                <img
                  src={getVideoThumbnail(short.thumbnailUrl)}
                  onError={handleThumbnailError}
                  alt={short.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />

                {/* Play Button Overlay on Hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/25">
                  <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>

                {/* Bottom Metadata Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 flex flex-col justify-end pointer-events-none">
                  <h3 className="text-xs font-bold text-white line-clamp-2 leading-tight drop-shadow-xs">
                    {short.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-zinc-300 font-semibold mt-1.5">
                    <span className="font-bold">{likesDisplay.toLocaleString()} views</span>
                    <span className="flex items-center gap-1 text-red-400">
                      <Heart className="w-3 h-3 fill-red-400" />
                      {likesDisplay.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="py-16 text-center space-y-4 bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 max-w-2xl mx-auto px-6">
          <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              {searchQuery ? 'No Shorts matching your search' : 'No Shorts published yet'}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mt-1">
              {searchQuery
                ? 'Try a different keyword or reset your filter to find your shorts.'
                : 'Upload vertical 15-60s bite-sized video stories to engage your subscribers instantly.'}
            </p>
          </div>
          {showCreateButton && onOpenUpload && (
            <button
              onClick={() => onOpenUpload('short')}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Short</span>
            </button>
          )}
        </div>
      )}

      {/* Interactive Modal Player for My Shorts */}
      <AnimatePresence>
        {selectedShort && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            {/* Backdrop click */}
            <div className="absolute inset-0" onClick={handleCloseModal} />

            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative aspect-[9/16] h-[calc(100vh-6rem)] max-h-[720px] w-full max-w-[400px] rounded-3xl overflow-hidden shadow-2xl bg-black border border-zinc-800 z-10 flex flex-col justify-between"
            >
              {/* Video Element */}
              <video
                ref={videoRef}
                src={selectedShort.videoUrl}
                poster={getVideoThumbnail(selectedShort.thumbnailUrl)}
                loop
                playsInline
                autoPlay
                muted={isMuted}
                onClick={togglePlay}
                className="absolute inset-0 w-full h-full object-cover cursor-pointer"
              />

              {/* Top Controls Bar */}
              <div className="relative z-10 p-4 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center text-white text-xs font-bold">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-white drop-shadow-xs">My Short</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors cursor-pointer"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={handleCloseModal}
                    className="p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Pause Center Indicator */}
              {!isPlaying && (
                <div
                  onClick={togglePlay}
                  className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-xs text-white flex items-center justify-center">
                    <Play className="w-8 h-8 fill-white ml-1" />
                  </div>
                </div>
              )}

              {/* Bottom Metadata & Actions */}
              <div className="relative z-10 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end justify-between">
                <div className="space-y-1.5 max-w-[75%]">
                  <h3 className="text-sm font-bold text-white line-clamp-2 drop-shadow-md">
                    {selectedShort.title}
                  </h3>
                  <p className="text-xs text-zinc-300 font-normal">
                    {channelName} • {selectedShort.likes.toLocaleString()} views
                  </p>
                </div>

                {/* Actions Sidebar */}
                <div className="flex flex-col items-center gap-3">
                  <button
                    onClick={() => toggleLike(selectedShort.id)}
                    className="flex flex-col items-center gap-1 text-white cursor-pointer group"
                    title="Like"
                  >
                    <div
                      className={`p-2.5 rounded-full transition-colors ${
                        likedShortIds[selectedShort.id]
                          ? 'bg-red-600 text-white'
                          : 'bg-black/50 text-white group-hover:bg-black/70'
                      }`}
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          likedShortIds[selectedShort.id] ? 'fill-white' : ''
                        }`}
                      />
                    </div>
                    <span className="text-xs font-bold">
                      {selectedShort.likes + (likedShortIds[selectedShort.id] ? 1 : 0)}
                    </span>
                  </button>

                  <button
                    onClick={(e) => handleCopyLink(selectedShort, e)}
                    className="flex flex-col items-center gap-1 text-white cursor-pointer group"
                    title="Share"
                  >
                    <div className="p-2.5 rounded-full bg-black/50 group-hover:bg-black/70 text-white transition-colors">
                      {copiedId === selectedShort.id ? (
                        <Check className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Share2 className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-xs font-bold">Share</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
