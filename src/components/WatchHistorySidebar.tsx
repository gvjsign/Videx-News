import React from 'react';
import { X, History, Trash2, Calendar } from 'lucide-react';
import { Video } from '../types';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { getVideoUserInfo } from '../utils/userUtils';
import { getHistoryDateCategory, formatWatchTime, HistoryEntry } from '../utils/historyHelper';

interface WatchHistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  historyVideos: Video[];
  historyEntries?: HistoryEntry[];
  onSelectVideo: (video: Video) => void;
  onClearHistory: () => void;
  onRemoveVideo: (videoId: string) => void;
  onOpenJoinChannel?: (channel: any) => void;
}

export const WatchHistorySidebar: React.FC<WatchHistorySidebarProps> = ({
  isOpen,
  onClose,
  historyVideos,
  historyEntries,
  onSelectVideo,
  onClearHistory,
  onRemoveVideo,
}) => {
  // Group history items by date category
  const groupedHistory = React.useMemo(() => {
    const map = new Map<string, { video: Video; watchedAt: string }[]>();
    const order: string[] = [];

    const now = Date.now();
    const entries = historyEntries && historyEntries.length > 0
      ? historyEntries
      : historyVideos.map((v, i) => ({
          videoId: v.id,
          watchedAt: new Date(now - i * 3600000 * 3).toISOString()
        }));

    entries.forEach((entry) => {
      const video = historyVideos.find((v) => v.id === entry.videoId);
      if (!video) return;
      const dateCat = getHistoryDateCategory(entry.watchedAt);
      if (!map.has(dateCat)) {
        map.set(dateCat, []);
        order.push(dateCat);
      }
      map.get(dateCat)!.push({ video, watchedAt: entry.watchedAt });
    });

    return order.map((dateKey) => ({
      dateKey,
      items: map.get(dateKey)!,
    }));
  }, [historyEntries, historyVideos]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 dark:bg-black/60 transition-opacity" 
        onClick={onClose}
      />
      
      {/* Sidebar Panel */}
      <div className="relative w-full max-w-sm sm:max-w-md h-full bg-white dark:bg-zinc-900 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-red-600 dark:text-red-500" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Watch History</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
          {historyVideos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500 dark:text-zinc-400">
              <History className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-sm font-medium">Your watch history is empty.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedHistory.map((group) => (
                <div key={group.dateKey} className="space-y-3">
                  {/* Date Header */}
                  <div className="sticky top-0 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs py-1.5 flex items-center gap-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <Calendar className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />
                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">
                      {group.dateKey}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-medium ml-1">
                      ({group.items.length})
                    </span>
                  </div>

                  {/* Items in date group */}
                  <div className="space-y-3 pl-1">
                    {group.items.map(({ video, watchedAt }) => (
                      <div
                        key={video.id}
                        className="group relative flex gap-3 p-2 -mx-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
                      >
                        <div 
                          className="relative w-32 aspect-video bg-zinc-200 dark:bg-zinc-800 rounded-lg overflow-hidden shrink-0 cursor-pointer"
                          onClick={() => {
                            onSelectVideo(video);
                            onClose();
                          }}
                        >
                          <img 
                            src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)} 
                            onError={handleThumbnailError}
                            alt={video.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs font-medium px-1 rounded">
                            {video.duration}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div 
                            className="cursor-pointer"
                            onClick={() => {
                              onSelectVideo(video);
                              onClose();
                            }}
                          >
                            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-tight mb-1 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                              {video.title}
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                              {video.channelName}
                            </p>
                            {(() => {
                              const vUser = getVideoUserInfo(video);
                              return (
                                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                                  <img
                                    src={vUser.userAvatar}
                                    alt={vUser.userName}
                                    className="w-3.5 h-3.5 rounded-full object-cover shrink-0 ring-1 ring-zinc-200 dark:ring-zinc-700 shadow-2xs"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="truncate text-zinc-700 dark:text-zinc-300 font-medium">
                                    {vUser.userName}
                                  </span>
                                </div>
                              );
                            })()}
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                              Watched at {formatWatchTime(watchedAt)}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveVideo(video.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-all"
                              title="Remove from history"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {historyVideos.length > 0 && (
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
            <button
              onClick={onClearHistory}
              className="w-full py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Clear all watch history
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
