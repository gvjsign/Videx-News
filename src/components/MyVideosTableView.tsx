import React, { useState, useMemo, useEffect } from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { 
  Search, ShieldCheck, AlertOctagon, AlertTriangle, 
  Music, CheckCircle2, Info, DollarSign, MessageSquare, 
  Play, ShieldAlert, X, Check, ThumbsUp, Plus, PlaySquare,
  Upload,
  Edit, Trash2, Globe, LayoutGrid, List, MoreVertical, Download, Copy, ExternalLink, Layers,
  Loader2, BookOpen
} from 'lucide-react';
import { Video, HoverPreviewMode } from '../types';
import { getVideoStrikeInfo, VideoStrikeInfo } from '../data/videoStrikesData';
import { formatStrikeDate, formatViewCount, formatVideoDate, getVideoTimestamp } from '../utils/dateUtils';
import { calculateVideoReadTime } from '../utils/readTimeUtils';
import { VideoCard } from './VideoCard';
import { EditVideoModal } from './EditVideoModal';
import { BackButton } from './BackButton';
import { downloadAllVideosAsZip, ArchiveProgress, getPublishedVideos } from '../utils/videoArchiveUtils';

interface MyVideosTableViewProps {
  videos: Video[];
  onSelectVideo: (video: Video) => void;
  onSelectChannel?: (channelId: string) => void;
  onToggleWatchLater?: (video: Video) => void;
  onNavigate?: (page: string) => void;
  onOpenUpload?: (type: 'video' | 'short') => void;
  onEditVideo?: (video: Video) => void;
  onDeleteVideo?: (video: Video) => void;
  onPublishVideo?: (video: Video) => void;
  onBulkDeleteVideos?: (videoIds: string[]) => void;
  onBulkPublishVideos?: (videos: Video[]) => void;
  watchLaterVideos?: Video[];
  showControls?: boolean;
  title?: string;
  hideVideoHeading?: boolean;
  onBack?: () => void;
}

export const MyVideosTableView: React.FC<MyVideosTableViewProps> = ({
  videos,
  onSelectVideo,
  onSelectChannel,
  onToggleWatchLater,
  onNavigate,
  onOpenUpload,
  onEditVideo,
  onDeleteVideo,
  onPublishVideo,
  onBulkDeleteVideos,
  onBulkPublishVideos,
  watchLaterVideos = [],
  showControls = true,
  title = '',
  hideVideoHeading = false,
  onBack,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const [copiedVideoId, setCopiedVideoId] = useState<string | null>(null);
  const [selectedVideoIds, setSelectedVideoIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'table' | 'grid'>(() => {
    try {
      const saved = localStorage.getItem('videx_my_videos_view_mode');
      if (saved === 'grid' || saved === 'table') return saved;
    } catch (e) {}
    return 'table';
  });

  useEffect(() => {
    try {
      localStorage.setItem('videx_my_videos_view_mode', viewMode);
    } catch (e) {}
  }, [viewMode]);

  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [isEditVideoModalOpen, setIsEditVideoModalOpen] = useState(false);
  const [activeMoreMenuVideoId, setActiveMoreMenuVideoId] = useState<string | null>(null);

  // Archive Published Videos as Compressed ZIP state
  const [archiveProgress, setArchiveProgress] = useState<ArchiveProgress | null>(null);
  const isArchiving = archiveProgress !== null && archiveProgress.phase !== 'done' && archiveProgress.phase !== 'error';

  const publishedVideosCount = useMemo(() => {
    return getPublishedVideos(videos).length;
  }, [videos]);

  const handleDownloadAllZip = async () => {
    if (isArchiving) return;
    await downloadAllVideosAsZip(videos, {
      channelName: title || 'My Channel',
      onProgress: (p) => {
        setArchiveProgress(p);
        if (p.phase === 'done' || p.phase === 'error') {
          setTimeout(() => setArchiveProgress(null), 3500);
        }
      },
    });
  };

  const handleDownloadSelectedZip = async () => {
    if (isArchiving || selectedVideoIds.size === 0) return;
    const selectedVideos = videos.filter((v) => selectedVideoIds.has(v.id));
    await downloadAllVideosAsZip(selectedVideos, {
      channelName: title || 'My Channel',
      onProgress: (p) => {
        setArchiveProgress(p);
        if (p.phase === 'done' || p.phase === 'error') {
          setTimeout(() => setArchiveProgress(null), 3500);
        }
      },
    });
  };

  const handleOpenEdit = (video: Video, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingVideo(video);
    setIsEditVideoModalOpen(true);
    setActiveMoreMenuVideoId(null);
  };

  // Filter videos
  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const strike = getVideoStrikeInfo(video);
      const matchesSearch = 
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (video.tags && video.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))) ||
        (strike.claimant && strike.claimant.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesSearch;
    });
  }, [videos, searchQuery]);

  // Chronologically sort videos (Always fixed to newest by default with date)
  const chronologicallySortedVideos = useMemo(() => {
    return [...filteredVideos].sort((a, b) => {
      const timeA = getVideoTimestamp(a);
      const timeB = getVideoTimestamp(b);
      return timeB - timeA;
    });
  }, [filteredVideos]);



  const handleCopyLink = (videoId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(`${window.location.origin}/?v=${videoId}`);
      setCopiedVideoId(videoId);
      setTimeout(() => setCopiedVideoId(null), 2500);
    } catch (err) {}
  };

  return (
    <div className="space-y-4 w-full" id="my-videos-table-container">
      {/* Header section with Title and Upload CTA */}
      {!!title && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <BackButton onClick={onBack || (() => window.history.back())} />
            <div className="w-8 h-8 rounded-xl bg-rose-600/15 text-rose-600 dark:bg-rose-500/25 dark:text-rose-400 flex items-center justify-center shadow-2xs">
              <PlaySquare className="w-4.5 h-4.5" />
            </div>
            <span>{title}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800">
              {videos.length}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadAllZip}
              disabled={isArchiving || publishedVideosCount === 0}
              id="btn-download-all-published-zip-table"
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="Archive and download all your published videos as a compressed ZIP file"
            >
              {isArchiving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {archiveProgress?.phase === 'compressing'
                      ? `Compressing ${archiveProgress.percent}%...`
                      : `Archiving (${archiveProgress?.completedCount || 0}/${archiveProgress?.totalCount || publishedVideosCount})...`}
                  </span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download All ({publishedVideosCount})</span>
                </>
              )}
            </button>

            {onOpenUpload && (
              <button
                type="button"
                onClick={() => onOpenUpload('video')}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                id="btn-upload-my-video"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Video</span>
              </button>
            )}
          </div>
        </div>
      )}



      {/* Top Toolbar & Filter Chips */}
      {showControls && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search by title, tag, or claimant..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-zinc-900 dark:text-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-sm font-semibold"
                >
                  Clear
                </button>
              )}
            </div>


          </div>


        </div>
      )}

      {/* Video Content */}
      {chronologicallySortedVideos.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200/80 dark:border-zinc-800">
          <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
            <PlaySquare className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-white">No videos found</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
            {searchQuery
              ? 'Try clearing your search query.'
              : 'Upload a video to publish and manage it here in your library.'}
          </p>
          <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
            {onOpenUpload && (
              <button
                type="button"
                onClick={() => onOpenUpload('video')}
                className="px-5 py-2 text-xs sm:text-sm font-bold bg-transparent text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
                id="btn-empty-upload-video"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Video</span>
              </button>
            )}
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs sm:text-sm font-bold bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl transition-colors cursor-pointer"
              >
                Reset Search
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW OF ALL VIDEOS */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {chronologicallySortedVideos.map((v) => (
            <VideoCard
              key={v.id}
              video={v}
              onSelectVideo={onSelectVideo}
              onSelectChannel={onSelectChannel || (() => {})}
              onToggleWatchLater={onToggleWatchLater || (() => {})}
              onEditVideo={onEditVideo}
              isInWatchLater={watchLaterVideos.some(w => w.id === v.id)}
              hideHeading={hideVideoHeading}
            />
          ))}
        </div>
      ) : (
        /* LINE VIEW (TABLE) */
        <div className="w-full overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-xs">
                  <th className="py-3.5 px-4 w-12">
                    <input
                      type="checkbox"
                      className="rounded border-zinc-300 dark:border-zinc-700 bg-transparent text-rose-500 focus:ring-rose-500/50 cursor-pointer"
                      checked={chronologicallySortedVideos.length > 0 && selectedVideoIds.size === chronologicallySortedVideos.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedVideoIds(new Set(chronologicallySortedVideos.map(v => v.id)));
                        } else {
                          setSelectedVideoIds(new Set());
                        }
                      }}
                    />
                  </th>
                  <th className="py-3.5 px-4 min-w-[320px]">{!hideVideoHeading ? 'Video' : ''}</th>
                  <th className="py-3.5 px-3 min-w-[110px]">Visibility</th>

                  <th className="py-3.5 px-3 min-w-[120px]">Monetization</th>
                  <th className="py-3.5 px-3 min-w-[125px]">
                    <div className="flex items-center gap-1.5">
                      <span>Date</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-3 min-w-[90px]">Views</th>
                  <th className="py-3.5 px-3 min-w-[110px]">Engagement</th>
                  <th className="py-3.5 px-4 text-right min-w-[200px] xl:min-w-[240px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                {chronologicallySortedVideos.map((video) => {
                  const strike = getVideoStrikeInfo(video);
                  return (
                    <tr
                      key={video.id}
                      onClick={() => onSelectVideo(video)}
                      className={`hover:bg-zinc-50/90 dark:hover:bg-zinc-800/40 transition-colors group cursor-pointer ${selectedVideoIds.has(video.id) ? 'bg-zinc-50 dark:bg-zinc-800/30' : ''}`}
                    >
                      <td className="py-3.5 px-4 w-12" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            className="rounded border-zinc-300 dark:border-zinc-700 bg-transparent text-rose-500 focus:ring-rose-500/50 cursor-pointer"
                            checked={selectedVideoIds.has(video.id)}
                            onChange={(e) => {
                              const newSet = new Set(selectedVideoIds);
                              if (e.target.checked) newSet.add(video.id);
                              else newSet.delete(video.id);
                              setSelectedVideoIds(newSet);
                            }}
                          />
                        </div>
                      </td>
                      {/* 1. Video Cell */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-3">
                          <div className="relative w-28 aspect-video rounded-lg overflow-hidden bg-zinc-800 shrink-0 group-hover:ring-2 ring-red-500/50 transition-all shadow-xs">
                            <img
                              src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
                              onError={handleThumbnailError}
                              alt={video.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              referrerPolicy="no-referrer"
                            />
                            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-xs font-bold px-1.5 py-0.5 rounded">
                              {video.duration}
                            </span>
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Play className="w-5 h-5 text-white fill-white" />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            {!hideVideoHeading && (
                              <div className="flex items-center gap-2">
                                <h3 
                                  title={video.title}
                                  className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 line-clamp-1 leading-tight transition-colors"
                                >
                                  {video.title}
                                </h3>
                                <button
                                  type="button"
                                  onClick={(e) => handleOpenEdit(video, e)}
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-all cursor-pointer"
                                  title="Edit Title & Heading"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              {video.category && (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                                  {video.category}
                                </span>
                              )}
                              <span 
                                className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-200/60 dark:border-blue-900/40 text-[11px]"
                                title="Estimated read time"
                              >
                                <BookOpen className="w-3 h-3 text-blue-500 shrink-0" />
                                <span>{calculateVideoReadTime(video)}</span>
                              </span>
                              {video.isCreatedByUser && (
                                <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-1.5 py-0.5 rounded border border-red-200/50 dark:border-red-900/50">
                                  Your Upload
                                </span>
                              )}
                              <span className="text-xs text-zinc-400">
                                ID: {video.id}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Visibility Cell */}
                      <td className="py-3.5 px-3">
                        {strike.visibility === 'blocked_globally' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                            Blocked
                          </span>
                        ) : strike.visibility === 'blocked_partially' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                            Restricted
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Public
                          </span>
                        )}
                      </td>



                      {/* 4. Monetization Cell */}
                      <td className="py-3.5 px-3">
                        {strike.impactOnMonetization === 'ineligible' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400">
                            <DollarSign className="w-3.5 h-3.5 line-through opacity-70" />
                            <span>Ineligible</span>
                          </span>
                        ) : strike.impactOnMonetization === 'shared_with_claimant' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-yellow-600 dark:text-yellow-400">
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>Shared</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>Active</span>
                          </span>
                        )}
                      </td>

                      {/* 5. Date Cell */}
                      <td className="py-3.5 px-3 text-zinc-600 dark:text-zinc-300">
                        <p className="font-bold text-[12px] text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                          {formatVideoDate(video.uploadTimestamp || video.uploadedAt)}
                        </p>
                        <p className="text-xs text-zinc-400 font-medium">
                          Published
                        </p>
                      </td>

                      {/* 6. Views Cell */}
                      <td className="py-3.5 px-3 text-zinc-700 dark:text-zinc-200 font-bold text-[12px]">
                        {formatViewCount(video.viewsCount ?? video.views)}
                      </td>

                      {/* 7. Engagement Cell */}
                      <td className="py-3.5 px-3 text-zinc-600 dark:text-zinc-400">
                        <div className="flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300" title="Likes">
                            <ThumbsUp className="w-3 h-3 text-zinc-400" />
                            {(video.likes || 0).toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300" title="Comments">
                            <MessageSquare className="w-3 h-3 text-zinc-400" />
                            {(video.commentsCount || 0).toLocaleString()}
                          </span>
                        </div>
                      </td>

                      {/* 8. Actions Cell */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => { e.stopPropagation(); onPublishVideo ? onPublishVideo(video) : alert('Publish functionality coming soon.'); }}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 font-bold text-xs transition-colors"
                            title="Publish Video"
                          >
                            <Globe className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">Publish</span>
                          </button>

                          <button
                            onClick={(e) => handleOpenEdit(video, e)}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 font-bold text-xs transition-colors cursor-pointer"
                            title="Edit Video Details & Heading"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">Edit</span>
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); onDeleteVideo ? onDeleteVideo(video) : alert('Delete functionality coming soon.'); }}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-700 dark:text-red-400 font-bold text-xs transition-colors cursor-pointer"
                            title="Delete Video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">Delete</span>
                          </button>

                          {/* More Options Dropdown */}
                          <div className="relative" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMoreMenuVideoId(activeMoreMenuVideoId === video.id ? null : video.id);
                              }}
                              className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                              title="More Options"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {activeMoreMenuVideoId === video.id && (
                              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                                <button
                                  onClick={(e) => handleOpenEdit(video, e)}
                                  className="w-full text-left px-4 py-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                                >
                                  <Edit className="w-3.5 h-3.5 text-blue-600" />
                                  <span>Edit Title & Category</span>
                                </button>

                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMoreMenuVideoId(null);
                                    if (onPublishVideo) onPublishVideo(video);
                                    else alert('Published to feed!');
                                  }}
                                  className="w-full text-left px-4 py-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                                >
                                  <Globe className="w-3.5 h-3.5 text-cyan-600" />
                                  <span>Publish Status</span>
                                </button>
                                <div className="my-1 border-t border-zinc-200 dark:border-zinc-800"></div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMoreMenuVideoId(null);
                                    if (onDeleteVideo) onDeleteVideo(video);
                                  }}
                                  className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                                  <span>Delete Video</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Floating Toolbar */}
      {selectedVideoIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-4 z-50 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <span className="font-bold text-sm">
            {selectedVideoIds.size} video{selectedVideoIds.size !== 1 ? 's' : ''} selected
          </span>
          <div className="h-4 w-px bg-zinc-700 dark:bg-zinc-300"></div>
          <button
            onClick={handleDownloadSelectedZip}
            disabled={isArchiving}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600/40 dark:bg-emerald-600 dark:text-white dark:hover:bg-emerald-500 text-sm font-bold rounded-xl transition-colors cursor-pointer"
            title="Download selected videos as ZIP archive"
          >
            <Download className="w-4 h-4" />
            <span>Archive ZIP</span>
          </button>
          {onBulkPublishVideos && (
            <button
              onClick={() => {
                const selected = videos.filter(v => selectedVideoIds.has(v.id));
                onBulkPublishVideos(selected);
                setSelectedVideoIds(new Set());
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 dark:bg-emerald-500 dark:text-white dark:hover:bg-emerald-600 text-sm font-bold rounded-xl transition-colors"
            >
              <Globe className="w-4 h-4" />
              Publish
            </button>
          )}
          {onBulkDeleteVideos && (
            <button
              onClick={() => {
                onBulkDeleteVideos(Array.from(selectedVideoIds));
                setSelectedVideoIds(new Set());
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 text-red-300 hover:bg-red-500/30 dark:bg-red-500 dark:text-white dark:hover:bg-red-600 text-sm font-bold rounded-xl transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
          <button
            onClick={() => setSelectedVideoIds(new Set())}
            className="p-1.5 hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}



      {/* Edit Video Modal */}
      <EditVideoModal
        isOpen={isEditVideoModalOpen}
        onClose={() => {
          setIsEditVideoModalOpen(false);
          setEditingVideo(null);
        }}
        video={editingVideo}
        onSave={(updated) => {
          if (onEditVideo) onEditVideo(updated);
        }}
      />
    </div>
  );
};
