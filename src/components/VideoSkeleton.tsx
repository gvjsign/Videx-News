import React from 'react';

interface VideoSkeletonProps {
  count?: number;
}

export const VideoSkeletonCard: React.FC = () => {
  return (
    <div className="flex flex-col group select-none">
      {/* Thumbnail Skeleton */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep shadow-xs">
        {/* Duration badge placeholder */}
        <div className="absolute bottom-2 right-2 h-4 w-11 rounded bg-zinc-300/80 dark:bg-zinc-700/80 backdrop-blur-xs" />
      </div>

      {/* Details Row */}
      <div className="flex gap-3 mt-3 px-0.5">
        {/* Channel Avatar Circle Skeleton */}
        <div className="shrink-0 mt-0.5">
          <div className="w-[47px] h-[47px] rounded-full bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep border border-zinc-200/50 dark:border-zinc-700/50" />
        </div>

        {/* Text Details Skeleton */}
        <div className="flex-1 min-w-0 space-y-2 py-0.5">
          {/* Title line 1 & 2 */}
          <div className="space-y-1.5">
            <div className="h-5.5 w-[92%] rounded-md bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep" />
            <div className="h-5.5 w-[68%] rounded-md bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep" />
          </div>

          {/* Channel Name Line & Handle */}
          <div className="flex items-center gap-2 pt-0.5">
            <div className="h-3.5 w-28 rounded bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep" />
            <div className="h-3.5 w-16 rounded bg-zinc-200/70 dark:bg-zinc-800/70 animate-shimmer-sweep" />
          </div>

          {/* Meta & Category Info Line */}
          <div className="flex items-center gap-2 pt-0.5">
            <div className="h-3 w-12 rounded bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep" />
            <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep" />
            <div className="h-3 w-20 rounded bg-zinc-200 dark:bg-zinc-800 animate-shimmer-sweep" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const VideoSkeletonGrid: React.FC<VideoSkeletonProps> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
      {Array.from({ length: count }).map((_, index) => (
        <VideoSkeletonCard key={`video-skeleton-${index}`} />
      ))}
    </div>
  );
};
