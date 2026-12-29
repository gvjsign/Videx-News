import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, Heart, Clock, Compass } from 'lucide-react';
import { Video, Channel } from '../types';
import { VideoCard, HoverPreviewMode } from './VideoCard';
import { getPersonalizedRecommendations } from '../utils/recommendationEngine';

interface ForYouSectionProps {
  videos: Video[];
  channels: Channel[];
  likedVideoIds: string[];
  historyIds: string[];
  watchLaterIds?: string[];
  readLaterIds?: string[];
  hoverPreviewMode?: HoverPreviewMode;
  onSelectVideo: (video: Video) => void;
  onSelectChannel: (channelId: string) => void;
  onSelectCategory?: (category: string) => void;
  onToggleWatchLater: (video: Video) => void;
  onToggleLike: (video: Video) => void;
  onOpenLocationPopup?: (location?: string) => void;
}

export const ForYouSection: React.FC<ForYouSectionProps> = ({
  videos,
  channels,
  likedVideoIds,
  historyIds,
  watchLaterIds = [],
  readLaterIds = [],
  hoverPreviewMode = 'thumbnail-frame',
  onSelectVideo,
  onSelectChannel,
  onSelectCategory,
  onToggleWatchLater,
  onToggleLike,
  onOpenLocationPopup,
}) => {
  // Compute recommendations
  const recommendedItems = useMemo(() => {
    const rawRecommendations = getPersonalizedRecommendations(videos, likedVideoIds, historyIds);
    // Return top 4 unique videos
    return rawRecommendations.slice(0, 4);
  }, [videos, likedVideoIds, historyIds]);

  const hasEngagement = likedVideoIds.length > 0 || historyIds.length > 0;

  if (recommendedItems.length === 0) return null;

  return (
    <div 
      id="for-you-recommendations-section" 
      className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-4"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9.5 h-9.5 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-[23px] h-[23px]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-zinc-950 dark:text-white tracking-tight">
                Recommended For You
              </h3>
              <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200/40 dark:border-indigo-800/40">
                Personalized
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {hasEngagement 
                ? "Smart content recommendation based on your liked videos and watch history"
                : "Popular and trending stories on Videx to get you started"}
            </p>
          </div>
        </div>

        {/* User Interaction Stats Summary */}
        <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          <div className="flex items-center gap-1" title={`${likedVideoIds.length} Liked Videos`}>
            <Heart className="w-[20.2px] h-[20.2px] text-rose-500 fill-current" />
            <span className="font-bold text-zinc-700 dark:text-zinc-300">{likedVideoIds.length}</span>
            <span className="hidden xs:inline">liked</span>
          </div>
          <div className="w-[1px] h-3 bg-zinc-300 dark:bg-zinc-700" />
          <div className="flex items-center gap-1" title={`${historyIds.length} Watched Videos`}>
            <Clock className="w-[20.2px] h-[20.2px] text-blue-500" />
            <span className="font-bold text-zinc-700 dark:text-zinc-300">{historyIds.length}</span>
            <span className="hidden xs:inline">watched</span>
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6">
        {recommendedItems.map((item, index) => (
          <motion.div
            key={`foryou-${item.video.id}-${index}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            className="relative group"
          >
            <VideoCard
              video={item.video}
              onSelectVideo={onSelectVideo}
              onSelectChannel={onSelectChannel}
              onSelectCategory={onSelectCategory}
              onToggleWatchLater={onToggleWatchLater}
              onToggleLike={onToggleLike}
              onOpenLocationPopup={onOpenLocationPopup}
              isInWatchLater={watchLaterIds.includes(item.video.id)}
              isInReadLater={readLaterIds.includes(item.video.id)}
              enableHoverPreview={hoverPreviewMode !== 'off'}
              hoverPreviewMode={hoverPreviewMode}
            />
          </motion.div>
        ))}
      </div>

      {/* Cold Start Guidance Box */}
      {!hasEngagement && (
        <div className="mt-2 p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/30 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
              Want more precise recommendations?
            </h4>
            <p className="text-[11px] text-indigo-700/80 dark:text-indigo-400/80 mt-0.5">
              Start playing videos or react with 👍 ❤️ 😂 emojis on the player page, and this feed will adapt dynamically to your personal tastes!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
