import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  X,
  Play,
  Clock,
  CheckCircle,
  Eye,
  BookOpen,
  MapPin,
  Calendar,
  ThumbsUp,
  MessageSquare,
  Sparkles,
  Copy,
  Check,
  Tag,
  Tv,
  Film,
  ExternalLink,
  Users,
} from 'lucide-react';
import { Video } from '../types';
import { formatVideoDate, formatViewCount } from '../utils/dateUtils';
import { useVideoUser } from '../utils/userUtils';

interface VideoQuickViewModalProps {
  video: Video;
  isOpen: boolean;
  onClose: () => void;
  onSelectVideo: (video: Video) => void;
  onSelectChannel: (channelId: string) => void;
  onSelectCategory?: (category: string) => void;
  onToggleWatchLater: (video: Video) => void;
  onToggleReadLater?: (video: Video) => void;
  onOpenLocationPopup?: (location?: string) => void;
  isInWatchLater?: boolean;
  isInReadLater?: boolean;
}

export const VideoQuickViewModal: React.FC<VideoQuickViewModalProps> = ({
  video,
  isOpen,
  onClose,
  onSelectVideo,
  onSelectChannel,
  onSelectCategory,
  onToggleWatchLater,
  onToggleReadLater,
  onOpenLocationPopup,
  isInWatchLater = false,
  isInReadLater = false,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const userInfo = useVideoUser(video);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      // Prevent body scrolling while modal is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleCopyShareLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}?v=${video.id}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const getEstimatedReadTime = (desc?: string) => {
    if (!desc) return '1 min read';
    const words = desc.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 180));
    return `${minutes} min read`;
  };

  const detectedLocation = (video as any).location || (() => {
    const combined = `${video.title} ${video.description} ${video.channelName} ${(video.tags || []).join(' ')}`.toLowerCase();
    const topDistricts = [
      'West Godavari', 'East Godavari', 'Krishna', 'Visakhapatnam', 'Guntur',
      'Tirupati', 'Kurnool', 'Anantapur',
      'Chittoor', 'Prakasam', 'Srikakulam', 'Vijayanagaram', 'Bhimavaram', 'Vijayawada'
    ];
    for (const dist of topDistricts) {
      if (combined.includes(dist.toLowerCase())) return dist;
    }
    return null;
  })();

  const rawViews = video.viewsCount ?? (video.views ? (typeof video.views === 'number' ? video.views : parseInt(String(video.views).replace(/[^0-9]/g, '')) || 1000) : 1000);
  const rawLikes = video.likes || Math.floor(rawViews * 0.08) || 120;
  const rawShares = video.sharesCount ?? (video.shares ?? (Math.floor(rawViews * 0.03) || 24));
  const rawComments = video.commentsCount ?? (Math.floor(rawViews * 0.02) || 15);

  const cleanDescription = React.useMemo(() => {
    if (!video.description) return '';
    return video.description
      .replace(/(?:\r?\n){1,2}(?:Timestamps|Time Stamps|Key Moments|Chapters):\s*(?:\r?\n(?:\s*(?:[0-9]{1,2}:)?[0-5]?[0-9]:[0-5][0-9]\s*[-–—:]?.*))+/gi, '')
      .replace(/^(?:[0-9]{1,2}:)?[0-5]?[0-9]:[0-5][0-9]\s*[-–—:]?\s*.+$/gm, '')
      .trim();
  }, [video?.description]);

  if (!isOpen || !video) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto"
        onClick={onClose}
        id={`quick-view-overlay-${video.id}`}
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden z-10"
        >
          {/* Header Bar */}
          <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 bg-zinc-50/80 dark:bg-zinc-950/80 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    Quick View Video Summary
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-extrabold">
                    Overlay
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Preview description, broadcaster metadata & telemetry without leaving page
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Close Quick View (Esc)"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
            {/* Media Visual Banner & Action Bar */}
            <div className="relative rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm group">
              <div className="relative aspect-video w-full max-h-[300px] overflow-hidden">
                <img
                  src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
                  onError={handleThumbnailError}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                {/* Duration Badge */}
                <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/80 backdrop-blur-md text-xs font-mono font-bold text-white border border-white/20">
                  {video.duration || '03:45'}
                </div>

                {/* Center Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectVideo(video);
                    }}
                    className="p-4 rounded-full bg-red-600/90 hover:bg-red-600 text-white shadow-2xl transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer ring-4 ring-white/30"
                    title="Watch Full Video"
                  >
                    <Play className="w-8 h-8 fill-white ml-0.5" />
                  </button>
                </div>

                {/* Bottom Overlay Info */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
                  <div className="flex items-center gap-2 font-medium drop-shadow">
                    <span className="font-bold">{formatVideoDate(video.uploadTimestamp)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-bold drop-shadow">
                    <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                    <span>{getEstimatedReadTime(video.description)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Video Title & Actions */}
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white leading-snug">
                {video.title}
              </h2>

              {/* Action Buttons Bar */}
              <div className="flex items-center gap-2 flex-wrap pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectVideo(video);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Watch Video</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchLater(video)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                    isInWatchLater
                      ? 'bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400'
                      : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  <Clock className={`w-4 h-4 ${isInWatchLater ? 'fill-red-500/20 text-red-600' : ''}`} />
                  <span>{isInWatchLater ? 'Saved in Watch Later' : 'Save to Watch Later'}</span>
                </button>




                {detectedLocation && onOpenLocationPopup && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLocationPopup(detectedLocation);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-red-500 animate-pulse" />
                    <span>{detectedLocation} Hub</span>
                  </button>
                )}
              </div>
            </div>

            {/* Broadcaster & Contributor Profile Strip */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4 flex-wrap">
              <div
                onClick={() => {
                  onClose();
                  onSelectChannel(video.channelId);
                }}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-zinc-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    <span>{video.channelName}</span>
                    {video.channelVerified && (
                      <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500 text-white dark:text-zinc-900 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1.5 flex-wrap">
                    <span>{video.channelHandle || `@${video.channelId}`}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{video.channelSubscribers || '100K+'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Reporter / User Identity */}
              <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">
                <div>
                  <div className="text-xs text-zinc-400 uppercase font-semibold">Reported By</div>
                  <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{userInfo.userName}</div>
                </div>
              </div>
            </div>

            {/* Telemetry & Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
                  <Eye className="w-3.5 h-3.5 text-blue-500" />
                  <span>Total Views</span>
                </div>
                <div className="text-base font-black text-zinc-900 dark:text-white mt-1">
                  {rawViews.toLocaleString()}
                </div>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
                  <ThumbsUp className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Engagement</span>
                </div>
                <div className="text-base font-black text-zinc-900 dark:text-white mt-1">
                  {rawLikes.toLocaleString()} Likes
                </div>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  <span>Published</span>
                </div>
                <div className="text-sm font-bold text-zinc-900 dark:text-white mt-1 truncate">
                  {formatVideoDate(video.uploadTimestamp)}
                </div>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
                  <Film className="w-3.5 h-3.5 text-purple-500" />
                  <span>Format</span>
                </div>
                <div className="text-sm font-bold text-zinc-900 dark:text-white mt-1">
                  1080p HD • Stereo
                </div>
              </div>
            </div>

            {/* Video Description Section */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                Description & Telecast Notes
              </h4>
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line max-h-60 overflow-y-auto">
                {cleanDescription || video.description || 'No detailed description provided for this broadcast.'}
              </div>
            </div>



            {/* Tags & Categories */}
            {((video.tags && video.tags.length > 0) || video.category) && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-zinc-400" />
                  Categories & Tags
                </h4>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {video.category && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectCategory?.(video.category);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors cursor-pointer"
                    >
                      Category: {video.category}
                    </button>
                  )}
                  {(video.tags || []).map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                    >
                      {t.replace(/^#/, '')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectChannel(video.channelId);
              }}
              className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Visit Station Hub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 font-bold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectVideo(video);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 font-bold text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Watch Video</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>

    </AnimatePresence>
  );
};
