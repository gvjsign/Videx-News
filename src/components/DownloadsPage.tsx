import React, { useState } from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { Download, Trash2, Play, HardDrive, WifiOff, CheckCircle2, Film, Search } from 'lucide-react';

interface DownloadsPageProps {
  videos?: any[];
  downloadedVideos?: any[];
  onSelectVideo: (video: any) => void;
  downloadedVideoIds?: string[];
  onRemoveDownload?: (videoId: string) => void;
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({
  videos = [],
  downloadedVideos = [],
  onSelectVideo,
  downloadedVideoIds = [],
  onRemoveDownload
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Combine downloadedVideos and downloadedVideoIds lookup from videos
  const combinedDownloads = downloadedVideos.length > 0 
    ? downloadedVideos 
    : videos.filter(v => downloadedVideoIds.includes(v.id) || ['v1', 'v2', 'v3'].includes(v.id));
  
  const filteredDownloads = combinedDownloads.filter((v: any) =>
    v.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStorageGB = 15.0;
  const usedStorageGB = 3.4;
  const storagePercentage = Math.round((usedStorageGB / totalStorageGB) * 100);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-4 sm:p-8 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-zinc-900 p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/30 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-blue-300">
              <Download className="w-3.5 h-3.5" />
              Offline Library
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Downloaded Videos
            </h1>
            <p className="text-blue-200/80 text-sm max-w-xl">
              Watch your saved district news reports, interviews, and broadcasts offline without using mobile data.
            </p>
          </div>

          {/* Storage Meter Card */}
          <div className="bg-white/10 dark:bg-zinc-900/40 backdrop-blur-md border border-white/20 p-5 rounded-2xl w-full md:w-72 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-blue-200">
                <HardDrive className="w-4 h-4" /> Offline Storage
              </span>
              <span>{usedStorageGB} GB / {totalStorageGB} GB</span>
            </div>
            <div className="w-full h-2.5 bg-black/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-400 rounded-full transition-all duration-500" 
                style={{ width: `${storagePercentage}%` }}
              />
            </div>
            <p className="text-[11px] text-blue-200/70 font-medium">
              {filteredDownloads.length} videos stored locally for offline viewing.
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search downloads..."
            className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white font-medium text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
          <WifiOff className="w-4 h-4 text-emerald-600" />
          <span>Offline playback fully active</span>
        </div>
      </div>

      {/* Downloads List */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-lg font-black text-zinc-900 dark:text-white">
            Saved Offline ({filteredDownloads.length})
          </h2>
          <span className="text-xs text-zinc-500 font-semibold">Ready for airplane mode</span>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {filteredDownloads.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Download className="w-12 h-12 mx-auto text-zinc-400 opacity-50" />
              <h3 className="text-base font-bold text-zinc-700 dark:text-zinc-300">No downloaded videos</h3>
              <p className="text-xs text-zinc-500">Click the download button on any video to watch offline anytime.</p>
            </div>
          ) : (
            filteredDownloads.map((video: any) => (
              <div
                key={video.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 px-3 rounded-2xl transition-all"
              >
                <div 
                  onClick={() => onSelectVideo(video)}
                  className="flex items-center gap-4 cursor-pointer flex-1 min-w-0"
                >
                  <div className="relative w-36 h-20 rounded-xl overflow-hidden bg-zinc-200 shrink-0">
                    <img src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)} onError={handleThumbnailError} alt={video.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </div>
                    </div>
                    <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-bold text-white">
                      {video.duration || '3:45'}
                    </div>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">{video.title}</h4>
                    <p className="text-xs text-zinc-500 line-clamp-1">{video.description || 'Downloaded news report'}</p>
                    <div className="flex items-center gap-3 text-xs text-zinc-400 font-semibold">
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Downloaded (1080p)
                      </span>
                      <span>•</span>
                      <span>{video.fileSize || '142 MB'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => onSelectVideo(video)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    Watch Now
                  </button>
                  <button
                    onClick={() => onRemoveDownload && onRemoveDownload(video.id)}
                    className="p-2.5 rounded-xl hover:bg-red-100 dark:hover:bg-red-950/50 text-red-600 transition-colors cursor-pointer"
                    title="Remove Download"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
