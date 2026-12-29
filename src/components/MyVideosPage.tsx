import React, { useState, useEffect, useMemo } from 'react';
import { Video, Playlist, Channel } from '../types';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  FileVideo,
  Send,
  Share2,
  Edit,
  Trash2,
  CheckSquare,
  Square,
  ListPlus,
  Plus,
  Check,
  Search,
  Eye,
  X,
  Sparkles,
  Newspaper,
  ExternalLink,
  LayoutGrid,
  MapPin,
  Save,
  Radio,
  MonitorPlay,
  Grid3X3,
  BarChart2,
  Download,
  Loader2,
  FileArchive
} from 'lucide-react';
import { BackButton } from './BackButton';
import { BreakingNewsPage } from './BreakingNewsPage';
import { ThumbnailsPage } from './ThumbnailsPage';
import { CreateVideoStudioModal } from './CreateVideoStudioModal';
import { INITIAL_CHANNELS } from '../data/mockData';
import { downloadAllVideosAsZip, ArchiveProgress, getPublishedVideos } from '../utils/videoArchiveUtils';

interface MyVideosPageProps {
  videos: Video[];
  playlists?: Playlist[];
  watchLaterVideos?: Video[];
  channels?: Channel[];
  currentUser?: any;
  onSelectVideo?: (video: Video, playlist?: Playlist) => void;
  onShare?: (video: Video) => void;
  onOpenShare?: (video: any) => void;
  onEdit?: (video: Video) => void;
  onEditVideo?: (video: any) => void;
  onDelete?: (video: Video) => void;
  onBulkDelete?: (videoIds: string[]) => void;
  onPublishToggle?: (video: Video) => void;
  onPublishVideo?: (video: Video) => void;
  onOpenUpload?: (type?: 'video' | 'short') => void;
  onOpenBulkPlaylist?: (selectedIds: string[]) => void;
  onOpenCreatePlaylist?: () => void;
  onPlayPlaylist?: (pl: any) => void;
  onNavigate?: (sec: any) => void;
  onBack?: () => void;
}

export const MyVideosPage: React.FC<MyVideosPageProps> = ({
  videos = [],
  playlists = [],
  channels = [],
  currentUser,
  onSelectVideo = () => {},
  onShare = () => {},
  onEdit = () => {},
  onDelete = () => {},
  onBulkDelete = () => {},
  onPublishToggle = () => {},
  onPublishVideo,
  onOpenUpload = () => {},
  onOpenBulkPlaylist = () => {},
  onNavigate,
  onBack
}) => {
  const allChannels = (channels && channels.length > 0) ? channels : INITIAL_CHANNELS;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'videos' | 'thumbnails' | 'breaking-news'>('videos');

  // Archive Published Videos as Compressed ZIP state
  const [archiveProgress, setArchiveProgress] = useState<ArchiveProgress | null>(null);
  const isArchiving = archiveProgress !== null && archiveProgress.phase !== 'done' && archiveProgress.phase !== 'error';

  const publishedVideosCount = useMemo(() => {
    return getPublishedVideos(videos).length;
  }, [videos]);

  const handleDownloadAllZip = async () => {
    if (isArchiving) return;
    const channelName = allChannels.find(c => c.id === targetChannelLocationId)?.name || 'My Channel';
    await downloadAllVideosAsZip(videos, {
      channelName,
      onProgress: (p) => {
        setArchiveProgress(p);
        if (p.phase === 'done' || p.phase === 'error') {
          setTimeout(() => setArchiveProgress(null), 3500);
        }
      },
    });
  };

  const handleDownloadSelectedZip = async () => {
    if (isArchiving || selectedIds.length === 0) return;
    const selectedVideos = videos.filter((v) => selectedIds.includes(v.id));
    const channelName = allChannels.find(c => c.id === targetChannelLocationId)?.name || 'My Channel';
    await downloadAllVideosAsZip(selectedVideos, {
      channelName,
      onProgress: (p) => {
        setArchiveProgress(p);
        if (p.phase === 'done' || p.phase === 'error') {
          setTimeout(() => setArchiveProgress(null), 3500);
        }
      },
    });
  };

  // Target Channel Location with Instant Save
  const [targetChannelLocationId, setTargetChannelLocationId] = useState<string>(() => {
    return localStorage.getItem('videx_target_channel_location_id') || localStorage.getItem('videx_target_channel_id') || 'all';
  });
  const [targetChannelSaved, setTargetChannelSaved] = useState<boolean>(false);

  // Sync when changed elsewhere
  useEffect(() => {
    const handleLocationSync = (e: any) => {
      if (e?.detail?.channelId && e.detail.channelId !== targetChannelLocationId) {
        setTargetChannelLocationId(e.detail.channelId);
      }
    };
    window.addEventListener('videx_target_channel_location_changed', handleLocationSync);
    return () => window.removeEventListener('videx_target_channel_location_changed', handleLocationSync);
  }, [targetChannelLocationId]);

  const handleInstantSaveTargetChannel = (channelIdToSave?: string) => {
    const idToSave = channelIdToSave || targetChannelLocationId;
    localStorage.setItem('videx_target_channel_location_id', idToSave);
    localStorage.setItem('videx_target_channel_id', idToSave);
    localStorage.setItem('videx_channel_ticker_target_channel_id', idToSave);

    const targetChan = allChannels.find(c => c.id === idToSave);
    const label = idToSave === 'all' 
      ? 'All Local Channels (Aggregated Broadcast)' 
      : (targetChan ? `${targetChan.name} (${targetChan.locationInfo?.district || 'District'})` : idToSave);

    window.dispatchEvent(new CustomEvent('videx_target_channel_location_changed', {
      detail: { channelId: idToSave, channelName: label }
    }));

    setTargetChannelSaved(true);
    showToast(`✓ Target Channel Location saved instantly: ${label}`);
    setTimeout(() => setTargetChannelSaved(false), 3000);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtered List
  const filteredVideos = videos.filter((v) => {
    const matchesSearch =
      v.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;

    let matchesChannel = true;
    if (targetChannelLocationId !== 'all') {
      const targetChan = allChannels.find(c => c.id === targetChannelLocationId);
      if (targetChan) {
        const cName = targetChan.name.toLowerCase();
        const vChan = (v.channelName || '').toLowerCase();
        matchesChannel = vChan.includes(cName) || cName.includes(vChan);
      }
    }

    return matchesSearch && matchesStatus && (targetChannelLocationId === 'all' || matchesChannel || videos.length <= 4);
  });

  const isAllSelected =
    filteredVideos.length > 0 && selectedIds.length === filteredVideos.length;

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredVideos.map((v) => v.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleExecuteBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected videos?`)) {
      onBulkDelete(selectedIds);
      showToast(`Successfully deleted ${selectedIds.length} videos.`);
      setSelectedIds([]);
    }
  };

  const handleSinglePublish = (video: Video) => {
    onPublishToggle(video);
    const newStatus = video.status === 'Published' ? 'Draft' : 'Published';
    showToast(`"${video.title}" status updated to ${newStatus}.`);
  };

  const handleSingleDelete = (video: Video) => {
    if (window.confirm(`Delete "${video.title}" permanently?`)) {
      onDelete(video);
      showToast(`Deleted "${video.title}".`);
      setSelectedIds(selectedIds.filter((id) => id !== video.id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 min-h-screen">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl font-bold text-xs flex items-center gap-2 animate-in slide-in-from-top-3">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Simplified Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <BackButton onClick={onBack || (() => window.history.back())} />
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center shadow-md shadow-red-600/30 shrink-0">
            <FileVideo className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white tracking-tight">My Videos Library</h1>
              <span className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-bold">
                {videos.length}
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Manage video publishing, edits, thumbnails, and media assets.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Download All Published Videos Archive Button */}
          <button
            type="button"
            onClick={handleDownloadAllZip}
            disabled={isArchiving || publishedVideosCount === 0}
            id="btn-download-all-published-zip"
            className={`text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
              isArchiving
                ? 'bg-amber-600 text-white shadow-amber-600/30'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
            }`}
            title="Archive and download all your published videos as a single compressed ZIP file"
          >
            {isArchiving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>
                  {archiveProgress?.phase === 'compressing'
                    ? `Compressing ${archiveProgress.percent}%...`
                    : `Archiving (${archiveProgress?.completedCount || 0}/${archiveProgress?.totalCount || publishedVideosCount})...`}
                </span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download All ({publishedVideosCount})</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsStudioOpen(true)}
            className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md shadow-red-600/20 transition flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create Video</span>
          </button>
        </div>
      </div>

      {/* Archiving Progress Banner */}
      {isArchiving && archiveProgress && (
        <div className="bg-emerald-950/70 border border-emerald-800/80 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <Loader2 className="w-4 h-4 text-emerald-400 animate-spin shrink-0" />
            <div>
              <p className="font-bold text-white">
                Archiving published videos into ZIP ({archiveProgress.completedCount}/{archiveProgress.totalCount})
              </p>
              <p className="text-emerald-300/80 text-[11px] truncate max-w-md">
                {archiveProgress.currentTitle || 'Preparing media assets, thumbnails, and metadata catalog...'}
              </p>
            </div>
          </div>
          <div className="w-full sm:w-48 bg-emerald-950 rounded-full h-2 border border-emerald-800 overflow-hidden shrink-0">
            <div 
              className="bg-emerald-500 h-full transition-all duration-300"
              style={{ width: `${archiveProgress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Target Channel Location Control Bar with Instant Save Button */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0 shadow-xs">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-zinc-900 dark:text-white tracking-wide">Target Channel Location:</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-mono font-bold">
                {targetChannelLocationId === 'all' 
                  ? 'All 26 Channels (Aggregated Broadcast)' 
                  : (allChannels.find(c => c.id === targetChannelLocationId)?.locationInfo?.district 
                      ? `${allChannels.find(c => c.id === targetChannelLocationId)?.name} (${allChannels.find(c => c.id === targetChannelLocationId)?.locationInfo?.district})`
                      : allChannels.find(c => c.id === targetChannelLocationId)?.name || 'Selected Station')}
              </span>
            </div>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5">
              Select and instantly save target broadcast station location for all videos, library uploads, and live ticker bulletins.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={targetChannelLocationId}
            onChange={(e) => {
              const val = e.target.value;
              setTargetChannelLocationId(val);
              handleInstantSaveTargetChannel(val);
            }}
            className="flex-1 md:w-72 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-xl px-3.5 py-2 text-xs outline-none focus:border-emerald-500 cursor-pointer font-medium shadow-2xs"
          >
            <option value="all">★ All Channels &amp; Locations (26 Districts)</option>
            {allChannels.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.locationInfo?.district ? `— ${c.locationInfo.district}, ${c.locationInfo.state || ''}` : ''}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => handleInstantSaveTargetChannel()}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95 shadow-md ${
              targetChannelSaved
                ? 'bg-emerald-600 text-white shadow-emerald-600/30 ring-2 ring-emerald-400'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
            }`}
            title="Instant Save Target Channel Location"
          >
            {targetChannelSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{targetChannelSaved ? 'Saved Instantly!' : 'Instant Save'}</span>
          </button>
        </div>
      </div>

      {/* Creator Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('videos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'videos'
              ? 'bg-red-600 text-white shadow-sm'
              : 'bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 shadow-2xs'
          }`}
        >
          <FileVideo className="w-3.5 h-3.5" />
          <span>My Videos</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('thumbnails')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'thumbnails'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 shadow-2xs'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5 text-purple-600 dark:text-purple-300" />
          <span>Thumbnails Studio</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('breaking-news')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'breaking-news'
              ? 'bg-red-600 text-white shadow-sm'
              : 'bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 shadow-2xs'
          }`}
        >
          <Newspaper className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          <span>Breaking News Desk</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'breaking-news' ? (
        <div className="space-y-6">
          <BreakingNewsPage
            channels={channels}
            videos={videos}
            onNavigate={onNavigate}
          />
        </div>
      ) : activeTab === 'thumbnails' ? (
        <ThumbnailsPage
          videos={videos}
          onSelectVideo={onSelectVideo}
          onNavigate={onNavigate}
        />
      ) : (
        <div className="space-y-4">
          {/* Search & Status Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Search my videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl py-2 pl-9 pr-3 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-red-500 shadow-2xs font-medium"
              />
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto no-scrollbar">
              <span className="text-xs text-zinc-700 dark:text-zinc-300 font-bold mr-1">Status:</span>
              {['All', 'Published', 'Draft', 'Scheduled'].map((st) => {
                const isSelected = statusFilter === st;
                return (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isSelected
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 shadow-2xs'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bulk Action Bar */}
          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between gap-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 p-3 rounded-2xl text-xs shadow-sm">
              <span className="font-bold text-red-700 dark:text-red-300">
                {selectedIds.length} video{selectedIds.length === 1 ? '' : 's'} selected
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSelectedZip}
                  disabled={isArchiving}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Archive selected videos into compressed ZIP"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Selected ({selectedIds.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBulkPlaylist(selectedIds)}
                  className="bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-700 cursor-pointer shadow-2xs"
                >
                  <ListPlus className="w-3.5 h-3.5 text-red-500" />
                  <span>Add to Playlist</span>
                </button>

                <button
                  type="button"
                  onClick={handleExecuteBulkDelete}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Selected</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white rounded-lg cursor-pointer"
                  title="Clear Selection"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Videos List Table */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
            {/* Table Header */}
            <div className="grid grid-cols-12 bg-zinc-50 dark:bg-zinc-800/90 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-700/80 text-[11px] font-bold text-zinc-900 dark:text-zinc-200 uppercase tracking-wider items-center">
              <div className="col-span-1 flex items-center justify-center">
                <button onClick={handleToggleSelectAll} className="p-1 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
                  {isAllSelected ? (
                    <CheckSquare className="w-4 h-4 text-red-500" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div className="col-span-6 sm:col-span-5 font-black text-zinc-900 dark:text-white">Video Details</div>
              <div className="hidden sm:block sm:col-span-2 text-center font-black text-zinc-900 dark:text-white">Status & Views</div>
              <div className="col-span-5 sm:col-span-4 text-right pr-2 font-black text-zinc-900 dark:text-white">Actions</div>
            </div>

            {/* Video Items Rows */}
            {filteredVideos.length > 0 ? (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredVideos.map((video) => {
                  const isSelected = selectedIds.includes(video.id);

                  return (
                    <div
                      key={video.id}
                      className={`grid grid-cols-12 px-4 py-3 items-center transition ${
                        isSelected ? 'bg-red-50 dark:bg-red-950/20' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      {/* Checkbox */}
                      <div className="col-span-1 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleToggleSelect(video.id)}
                          className="p-1 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-red-500" />
                          ) : (
                            <Square className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                          )}
                        </button>
                      </div>

                      {/* Video Details */}
                      <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0 pr-2">
                        <div
                          onClick={() => onSelectVideo(video)}
                          className="relative aspect-video w-20 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 cursor-pointer shrink-0 group border border-zinc-200 dark:border-zinc-700"
                        >
                          <img
                            src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
                            onError={handleThumbnailError}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          {video.duration && (
                            <span className="absolute bottom-1 right-1 bg-black/80 text-[9px] font-mono font-bold px-1 rounded text-white">
                              {video.duration}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3
                            onClick={() => onSelectVideo(video)}
                            className="text-xs font-bold text-zinc-900 dark:text-white truncate cursor-pointer hover:text-red-600 dark:hover:text-red-400 transition"
                          >
                            {video.title}
                          </h3>
                          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5 truncate font-medium">
                            {video.category} • {video.uploadedAt}
                          </p>
                        </div>
                      </div>

                      {/* Status & Views */}
                      <div className="hidden sm:flex sm:col-span-2 flex-col items-center justify-center gap-1 text-center">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                            video.status === 'Published'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800'
                              : 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800'
                          }`}
                        >
                          {video.status}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="col-span-5 sm:col-span-4 flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSinglePublish(video)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer shadow-2xs ${
                            video.status === 'Published'
                              ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                          }`}
                          title={video.status === 'Published' ? 'Unpublish to Draft' : 'Publish Video'}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">
                            {video.status === 'Published' ? 'Unpublish' : 'Publish'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onShare(video)}
                          className="p-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition cursor-pointer shadow-2xs"
                          title="Share Video"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            window.dispatchEvent(new CustomEvent('videx_open_audience_insights', { detail: { video } }));
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:hover:bg-indigo-600 dark:text-indigo-300 dark:hover:text-white border border-indigo-200 dark:border-indigo-800/60 transition cursor-pointer flex items-center gap-1.5 text-xs font-bold shadow-2xs"
                          title="Open Audience Insights Graph"
                        >
                          <BarChart2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
                          <span className="hidden sm:inline">Show Audience Insights</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onEdit(video)}
                          className="p-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition cursor-pointer shadow-2xs"
                          title="Edit Video Details"
                        >
                          <Edit className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                        </button>

                        <a
                          href="https://www.canva.com/s/designs?query=Youtube+free+thmbnails"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:hover:bg-purple-600 dark:text-purple-300 dark:hover:text-white border border-purple-200 dark:border-purple-800/60 transition cursor-pointer shadow-2xs"
                          title="Design Free YouTube Thumbnail on Canva"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-amber-300" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleSingleDelete(video)}
                          className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/40 dark:hover:bg-red-600 dark:text-red-400 dark:hover:text-white border border-red-200 dark:border-red-800/50 transition cursor-pointer shadow-2xs"
                          title="Delete Video"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 p-6 space-y-2 bg-white dark:bg-zinc-900">
                <FileVideo className="w-10 h-10 text-zinc-400 mx-auto" />
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">No videos match criteria</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">Upload or create a new video to get started.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <CreateVideoStudioModal
        isOpen={isStudioOpen}
        onClose={() => setIsStudioOpen(false)}
        channels={channels || INITIAL_CHANNELS}
        currentUser={currentUser}
        onPublishVideo={(newVideo) => {
          if (onPublishVideo) {
            onPublishVideo(newVideo as Video);
          }
        }}
      />
    </div>
  );
};
