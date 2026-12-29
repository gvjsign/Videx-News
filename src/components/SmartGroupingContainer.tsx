import React, { useState, useMemo, useRef } from 'react';
import { Video } from '../types';
import { VideoCard, HoverPreviewMode } from './VideoCard';
import {
  Layers,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Users,
  Tag,
  Flame,
} from 'lucide-react';

interface SmartGroupingContainerProps {
  videos: Video[];
  onSelectVideo: (video: Video) => void;
  onSelectChannel: (channelId: string) => void;
  onSelectCategory?: (category: string) => void;
  onToggleWatchLater: (video: Video) => void;
  onEditVideo?: (video: Video) => void;
  watchLaterIds?: string[];
  onOpenShare?: (shareData: { title: string; id: string; shareUrl?: string; isGroup?: boolean }) => void;
  hoverPreviewMode?: HoverPreviewMode;
  isSelectionMode?: boolean;
  selectedVideoIds?: string[];
  onToggleSelect?: (video: Video) => void;
}

export const SmartGroupingContainer: React.FC<SmartGroupingContainerProps> = ({
  videos,
  onSelectVideo,
  onSelectChannel,
  onSelectCategory,
  onToggleWatchLater,
  onEditVideo,
  watchLaterIds = [],
  onOpenShare,
  hoverPreviewMode = 'thumbnail-frame',
  isSelectionMode = false,
  selectedVideoIds = [],
  onToggleSelect,
}) => {
  const [groupingType, setGroupingType] = useState<'topic' | 'creator'>('topic');
  const [selectedGroupKey, setSelectedGroupKey] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [localShareData, setLocalShareData] = useState<{ title: string; id: string; shareUrl?: string; isGroup?: boolean } | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Group videos by topic (category) or creator (channelName)
  const groups = useMemo(() => {
    const map = new Map<string, Video[]>();
    
    videos.forEach((video) => {
      let key = '';
      if (groupingType === 'topic') {
        key = video.category || 'General News';
      } else {
        key = video.channelName || 'Official Channel';
      }

      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(video);
    });

    // Convert map to sorted array of groups (those with 2 or more videos prioritized)
    const list: { key: string; name: string; count: number; videos: Video[] }[] = [];
    map.forEach((vList, key) => {
      if (vList.length >= 2) {
        list.push({
          key,
          name: key,
          count: vList.length,
          videos: vList,
        });
      }
    });

    // Sort by largest group
    list.sort((a, b) => b.count - a.count);

    // If no group with >= 2, include all
    if (list.length === 0) {
      map.forEach((vList, key) => {
        list.push({
          key,
          name: key,
          count: vList.length,
          videos: vList,
        });
      });
    }

    return list;
  }, [videos, groupingType]);

  // Ensure active group key is valid
  const currentGroup = useMemo(() => {
    if (!groups.length) return null;
    const found = groups.find((g) => g.key === selectedGroupKey);
    return found || groups[0];
  }, [groups, selectedGroupKey]);

  const activeGroupKey = currentGroup ? currentGroup.key : '';

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 340;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleShareAll = () => {
    if (!currentGroup || currentGroup.videos.length === 0) return;
    const videoIds = currentGroup.videos.map((v) => v.id).join(',');
    const groupShareUrl = `${window.location.origin}/?group=${encodeURIComponent(currentGroup.name)}&type=${groupingType}&cluster=${encodeURIComponent(videoIds)}`;
    const shareObj = {
      id: currentGroup.videos[0].id,
      title: `Smart Group: ${currentGroup.name} (${currentGroup.videos.length} videos)`,
      shareUrl: groupShareUrl,
      isGroup: true,
    };

    if (onOpenShare) {
      onOpenShare(shareObj);
    } else {
      setLocalShareData(shareObj);
    }
  };

  if (!currentGroup || currentGroup.videos.length === 0) {
    return null;
  }

  return (
    <div
      id="smart-grouping-container"
      className="p-4 sm:p-5 rounded-2xl bg-zinc-50/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 shadow-xs transition-all duration-300 space-y-4"
    >
      {/* Smart Grouping Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center shadow-xs shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                Smart Grouping
              </span>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                {groupingType === 'topic' ? (
                  <>
                    <Tag className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                    <span>Topic: {currentGroup.name}</span>
                  </>
                ) : (
                  <>
                    <Users className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                    <span>Creator: {currentGroup.name}</span>
                  </>
                )}
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold border border-zinc-200 dark:border-zinc-700 shadow-2xs">
                {currentGroup.videos.length} videos
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Automatically clustered related coverage and stories based on {groupingType === 'topic' ? 'shared news topic' : 'content creator'}.
            </p>
          </div>
        </div>

        {/* Controls: Type Switcher & Expand/Collapse */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          {/* Group Mode Switcher */}
          <div className="inline-flex rounded-lg p-0.5 bg-zinc-200/80 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700 text-xs font-semibold">
            <button
              id="btn-smart-group-by-topic"
              onClick={() => {
                setGroupingType('topic');
                setSelectedGroupKey('');
              }}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                groupingType === 'topic'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Tag className="w-3 h-3" />
              <span>By Topic</span>
            </button>
            <button
              id="btn-smart-group-by-creator"
              onClick={() => {
                setGroupingType('creator');
                setSelectedGroupKey('');
              }}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                groupingType === 'creator'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3 h-3" />
              <span>By Creator</span>
            </button>
          </div>

          {/* Navigation Arrows for Horizontal Scroll (Compact mode only) */}
          {!isExpanded && (
            <div className="flex items-center gap-1">
              <button
                id="btn-smart-group-scroll-left"
                onClick={() => handleScroll('left')}
                className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-300 transition-colors shadow-2xs"
                title="Scroll Left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                id="btn-smart-group-scroll-right"
                onClick={() => handleScroll('right')}
                className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-300 transition-colors shadow-2xs"
                title="Scroll Right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}



          {/* Expand / Collapse Action Buttons */}
          {isExpanded ? (
            <button
              id="btn-smart-group-collapse"
              onClick={() => setIsExpanded(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-zinc-800 hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white rounded-lg shadow-xs transition-all cursor-pointer animate-in fade-in"
              title="Collapse to compact view"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Collapse</span>
            </button>
          ) : (
            <button
              id="btn-smart-group-expand"
              onClick={() => setIsExpanded(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-2xs transition-all cursor-pointer"
              title="Expand all videos in this cluster"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Expand ({currentGroup.videos.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Cluster Switcher Chips */}
      {groups.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-zinc-400 dark:text-zinc-500 font-semibold text-xs shrink-0 mr-1 flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-500" />
            Clusters:
          </span>
          {groups.map((g) => (
            <button
              key={g.key}
              onClick={() => setSelectedGroupKey(g.key)}
              className={`px-2.5 py-1 rounded-lg shrink-0 font-medium transition-all text-xs cursor-pointer ${
                g.key === activeGroupKey
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold shadow-xs'
                  : 'bg-white/80 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-zinc-700'
              }`}
            >
              {g.name} ({g.count})
            </button>
          ))}
        </div>
      )}

      {/* Video Content Display: Compact Horizontal Scroll vs Expanded Grid */}
      {isExpanded ? (
        <div className="space-y-3 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {currentGroup.videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onSelectVideo={onSelectVideo}
                onSelectChannel={onSelectChannel}
                onSelectCategory={onSelectCategory}
                onToggleWatchLater={onToggleWatchLater}
                onEditVideo={onEditVideo}
                isInWatchLater={watchLaterIds.includes(video.id)}
                hoverPreviewMode={hoverPreviewMode}
                isSelectionMode={isSelectionMode}
                isSelected={selectedVideoIds.includes(video.id)}
                onToggleSelect={onToggleSelect}
              />
            ))}
          </div>

          {/* Bottom quick Collapse button for convenient navigation in expanded mode */}
          <div className="flex justify-center pt-2">
            <button
              id="btn-smart-group-bottom-collapse"
              onClick={() => {
                setIsExpanded(false);
                scrollContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Collapse to Compact View</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto pb-2 pt-1 no-scrollbar scroll-smooth snap-x"
        >
          {currentGroup.videos.map((video) => (
            <div
              key={video.id}
              className="min-w-[280px] sm:min-w-[320px] max-w-[340px] shrink-0 snap-start"
            >
              <VideoCard
                video={video}
                onSelectVideo={onSelectVideo}
                onSelectChannel={onSelectChannel}
                onSelectCategory={onSelectCategory}
                onToggleWatchLater={onToggleWatchLater}
                onEditVideo={onEditVideo}
                isInWatchLater={watchLaterIds.includes(video.id)}
                hoverPreviewMode={hoverPreviewMode}
                isSelectionMode={isSelectionMode}
                isSelected={selectedVideoIds.includes(video.id)}
                onToggleSelect={onToggleSelect}
              />
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
