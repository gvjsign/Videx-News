import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Video, ShortVideo, Channel } from '../types';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { mergeChannelShortsWithSamples } from '../utils/channelSampleMedia';
import {
  Film,
  ThumbsUp,
  Music2,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  Check,
  ListVideo,
  X,
  Volume2,
  VolumeX,
  Share2,
  Sparkles,
  Layers
} from 'lucide-react';

export interface ShortsPageProps {
  videos?: Video[];
  shorts?: ShortVideo[];
  channels?: Channel[];
  userChannels?: Channel[];
  onSelectChannel?: (channelId: string, initialTab?: any) => void;
  onAddShort?: (newShort: any) => void;
  initialShortId?: string | null;
  initialChannelId?: string | null;
  onBack?: () => void;
}

export const ShortsPage: React.FC<ShortsPageProps> = ({
  videos = [],
  shorts = [],
  channels = [],
  onSelectChannel,
  initialShortId,
  initialChannelId,
  onBack,
}) => {
  const allItems = useMemo(() => {
    return (shorts && shorts.length > 0) ? shorts : (videos as any[]);
  }, [shorts, videos]);

  // Channel Mode State
  const [activeChannelId, setActiveChannelId] = useState<string | null>(() => {
    return initialChannelId || null;
  });

  // Auto-advance to next short when finished
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);

  // Queue drawer modal open state
  const [isQueueOpen, setIsQueueOpen] = useState<boolean>(false);

  // Mute / Pause state
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Toast banner for feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Group shorts by channel for navigation bar dropdown
  const channelGroups = useMemo(() => {
    const map = new Map<string, { channelId: string; channelName: string; channelAvatar?: string; count: number }>();
    allItems.forEach((s) => {
      const cId = s.channelId || s.channelName || 'general';
      const cName = s.channelName || 'Videx Channel';
      const cAvatar = s.channelAvatar;
      if (!map.has(cId)) {
        map.set(cId, { channelId: cId, channelName: cName, channelAvatar: cAvatar, count: 0 });
      }
      map.get(cId)!.count++;
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [allItems]);

  // Listen for global "videx_play_all_channel_shorts" custom event
  useEffect(() => {
    const handleGlobalPlayAll = (e: any) => {
      const targetCId = e?.detail?.channelId || e?.detail?.channelName;
      if (targetCId) {
        setActiveChannelId(targetCId);
        setCurrentIndex(0);
        showToast(`▶ Playing all shorts of ${e.detail.channelName || targetCId}!`);
      }
    };
    window.addEventListener('videx_play_all_channel_shorts', handleGlobalPlayAll);
    return () => window.removeEventListener('videx_play_all_channel_shorts', handleGlobalPlayAll);
  }, []);

  // Filter items based on activeChannelId
  const isChannelModeActive = Boolean(activeChannelId && activeChannelId !== 'all');

  const filteredItems = useMemo(() => {
    if (!isChannelModeActive || !activeChannelId) {
      return allItems;
    }
    const matching = allItems.filter(
      (s) => s.channelId === activeChannelId || s.channelName === activeChannelId
    );
    const targetChannel = channels.find(
      (c) => c.id === activeChannelId || c.name === activeChannelId
    );
    if (targetChannel) {
      return mergeChannelShortsWithSamples(matching, targetChannel, 6);
    }
    return matching.length > 0 ? matching : allItems;
  }, [allItems, activeChannelId, isChannelModeActive, channels]);

  const [currentIndex, setCurrentIndex] = useState(() => {
    if (initialShortId && allItems.length > 0) {
      const idx = allItems.findIndex((s) => s.id === initialShortId);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  // Sync initialShortId when passed
  useEffect(() => {
    if (initialShortId && filteredItems.length > 0) {
      const idx = filteredItems.findIndex((s) => s.id === initialShortId);
      if (idx >= 0) setCurrentIndex(idx);
    }
  }, [initialShortId, filteredItems]);

  const currentShort = filteredItems[currentIndex % (filteredItems.length || 1)] as any;
  const [likes, setLikes] = useState<number>(currentShort?.likes || 1200);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (currentShort) {
      setLikes(currentShort.likes || 1200);
      setIsLiked(false);
      setIsPlaying(true);
    }
  }, [currentIndex, currentShort]);

  // Video element reference for auto-advance and play/pause
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleNext = () => {
    if (filteredItems.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % filteredItems.length);
    }
  };

  const handlePrev = () => {
    if (filteredItems.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    }
  };

  // Video ended handler: auto-advance if enabled
  const handleVideoEnded = () => {
    if (autoAdvance) {
      handleNext();
    }
  };

  // Channel details for current short or active channel
  const currentShortChannelId = currentShort?.channelId || currentShort?.channelName || '';
  const currentShortChannelName = currentShort?.channelName || 'This Channel';
  const currentChannelShortsCount = useMemo(() => {
    if (!currentShort) return 0;
    return allItems.filter(
      (s) => (s.channelId && s.channelId === currentShort.channelId) || s.channelName === currentShort.channelName
    ).length;
  }, [allItems, currentShort]);

  // Activate "Play all shorts of the channel"
  const handlePlayAllCurrentChannelShorts = (targetCId?: string, targetCName?: string) => {
    const cId = targetCId || currentShortChannelId;
    const cName = targetCName || currentShortChannelName;
    if (!cId) return;

    setActiveChannelId(cId);
    // Find index of current short within channel's list, or start from 0
    const channelItems = allItems.filter((s) => s.channelId === cId || s.channelName === cId);
    const existingIdx = channelItems.findIndex((s) => s.id === currentShort?.id);
    setCurrentIndex(existingIdx >= 0 ? existingIdx : 0);
    showToast(`▶ Playing all ${channelItems.length} shorts of ${cName}!`);
  };

  // Exit channel mode and return to all shorts
  const handleExitChannelMode = () => {
    const prevShortId = currentShort?.id;
    setActiveChannelId(null);
    if (prevShortId) {
      const idx = allItems.findIndex((s) => s.id === prevShortId);
      if (idx >= 0) setCurrentIndex(idx);
    }
    showToast('Showing all shorts feed');
  };

  // Keyboard navigation (ArrowUp, ArrowDown, Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        if (videoRef.current) {
          if (videoRef.current.paused) {
            videoRef.current.play();
            setIsPlaying(true);
          } else {
            videoRef.current.pause();
            setIsPlaying(false);
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredItems]);

  if (!currentShort) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 space-y-3">
        <Film className="w-12 h-12 text-slate-600" />
        <h3 className="text-lg font-bold text-slate-300">No Shorts available</h3>
        {isChannelModeActive && (
          <button
            onClick={handleExitChannelMode}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Return to All Shorts
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col bg-slate-950 text-slate-100 select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-red-600 text-white px-4 py-2.5 rounded-2xl shadow-2xl font-bold text-xs flex items-center gap-2 animate-in slide-in-from-top-3">
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* SHORTS PAGE TOP NAVIGATION BAR */}
      <nav
        id="shorts-navigation-bar"
        className="w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-3 sm:px-6 py-2.5 shadow-md"
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left: Back, Brand, and Mode Status */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBack || (() => window.history.back())}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                title="Go back"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-600/20 text-red-500 border border-red-500/30 flex items-center justify-center shadow-xs">
                  <Film className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white tracking-tight">Videx Shorts</span>
                    {isChannelModeActive && (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-mono">
                        Channel Playlist
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate max-w-[220px]">
                    {isChannelModeActive
                      ? `${currentShortChannelName} • ${currentIndex + 1} of ${filteredItems.length}`
                      : `All Channels Feed (${allItems.length} shorts)`}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Channel Badge */}
            {isChannelModeActive && (
              <button
                type="button"
                onClick={handleExitChannelMode}
                className="sm:hidden text-[10px] font-bold px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 flex items-center gap-1"
                title="Return to All Shorts"
              >
                <X className="w-3 h-3" />
                <span>Exit</span>
              </button>
            )}
          </div>

          {/* Center & Right: Channel Selector, Play All Action Button, and Auto-Advance */}
          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar justify-end flex-wrap">
            {/* Channel Filter Selector Dropdown */}
            <div className="relative flex items-center">
              <select
                id="shorts-channel-selector"
                value={activeChannelId || 'all'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'all') {
                    handleExitChannelMode();
                  } else {
                    const chosen = channelGroups.find((c) => c.channelId === val || c.channelName === val);
                    handlePlayAllCurrentChannelShorts(val, chosen?.channelName || val);
                  }
                }}
                className="bg-slate-800 border border-slate-700 hover:border-slate-600 text-slate-100 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-red-500 cursor-pointer font-medium max-w-[160px] sm:max-w-[200px] truncate"
                title="Filter shorts by broadcast channel"
              >
                <option value="all">★ All Channels ({allItems.length})</option>
                {channelGroups.map((g) => (
                  <option key={g.channelId} value={g.channelId}>
                    {g.channelName} ({g.count})
                  </option>
                ))}
              </select>
            </div>

            {/* PRIMARY FEATURE: Play all shorts of the channel button */}
            <button
              type="button"
              id="btn-play-all-channel-shorts"
              onClick={() => {
                if (isChannelModeActive) {
                  // If already playing this channel, restart from short 1 or toggle
                  setCurrentIndex(0);
                  showToast(`Restarted playback of all shorts from ${currentShortChannelName}`);
                } else {
                  handlePlayAllCurrentChannelShorts();
                }
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95 whitespace-nowrap ${
                isChannelModeActive
                  ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/30 ring-2 ring-red-400'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
              }`}
              title={
                isChannelModeActive
                  ? `Playing all shorts of ${currentShortChannelName} (${filteredItems.length} videos). Click to restart from beginning.`
                  : `Play all ${currentChannelShortsCount} shorts of ${currentShortChannelName} in a continuous loop`
              }
            >
              {isChannelModeActive ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Playing: {currentShortChannelName} ({filteredItems.length})</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play all shorts of the channel ({currentChannelShortsCount})</span>
                </>
              )}
            </button>

            {/* Queue List Popover Toggle */}
            <button
              type="button"
              id="btn-shorts-queue"
              onClick={() => setIsQueueOpen(!isQueueOpen)}
              className={`p-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                isQueueOpen
                  ? 'bg-red-600 text-white border-red-500'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
              title="View playlist queue of shorts"
            >
              <ListVideo className="w-3.5 h-3.5" />
            </button>

            {/* Auto-Advance Toggle Button */}
            <button
              type="button"
              id="btn-shorts-auto-advance"
              onClick={() => {
                const nextVal = !autoAdvance;
                setAutoAdvance(nextVal);
                showToast(`Auto-Play Next: ${nextVal ? 'ON (advances automatically)' : 'OFF (loops current short)'}`);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border cursor-pointer whitespace-nowrap ${
                autoAdvance
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title="When enabled, advances automatically to the next short of the channel upon completion"
            >
              <span className={`w-2 h-2 rounded-full ${autoAdvance ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              <span className="hidden md:inline">Auto-Play Next</span>
              <span className="font-bold">{autoAdvance ? 'ON' : 'OFF'}</span>
            </button>

            {/* Exit Channel Mode Button */}
            {isChannelModeActive && (
              <button
                type="button"
                id="btn-exit-channel-mode"
                onClick={handleExitChannelMode}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
                title="Exit channel playlist and browse all shorts"
              >
                <X className="w-3.5 h-3.5" />
                <span>All Shorts</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* MAIN SHORTS VIEWPORT */}
      <div className="flex-1 flex items-center justify-center p-2 sm:p-4 relative overflow-hidden">
        {/* Short Container Box */}
        <div className="relative w-full max-w-sm sm:max-w-md aspect-[9/16] max-h-[82vh] bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-800/80 flex items-center justify-center group">
          {/* HTML5 Video Element */}
          <video
            ref={videoRef}
            key={currentShort.id}
            src={currentShort.videoUrl}
            poster={getVideoThumbnail(currentShort.thumbnailUrl)}
            controls={false}
            autoPlay
            muted={isMuted}
            loop={!autoAdvance}
            onEnded={handleVideoEnded}
            onClick={() => {
              if (videoRef.current) {
                if (videoRef.current.paused) {
                  videoRef.current.play();
                  setIsPlaying(true);
                } else {
                  videoRef.current.pause();
                  setIsPlaying(false);
                }
              }
            }}
            className="w-full h-full object-cover cursor-pointer"
          />

          {/* Pause Indicator overlay if user paused */}
          {!isPlaying && (
            <div
              onClick={() => {
                videoRef.current?.play();
                setIsPlaying(true);
              }}
              className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer pointer-events-auto"
            >
              <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white shadow-2xl border border-white/20">
                <Play className="w-8 h-8 fill-current ml-1" />
              </div>
            </div>
          )}

          {/* Top Video Header Overlay */}
          <div className="absolute top-0 inset-x-0 p-4 bg-gradient-to-b from-black/80 via-black/30 to-transparent flex items-center justify-between pointer-events-auto z-10">
            {/* Channel Mode Badge on Video */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-slate-200 border border-white/10 flex items-center gap-1.5 shadow-sm">
                <Layers className="w-3 h-3 text-red-400" />
                <span>
                  {currentIndex + 1} / {filteredItems.length}
                </span>
              </span>

              {isChannelModeActive && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600/90 text-white shadow-sm truncate max-w-[130px]">
                  {currentShortChannelName}
                </span>
              )}
            </div>

            {/* Sound Mute/Unmute Button */}
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-full bg-black/60 backdrop-blur-md hover:bg-black/80 text-white border border-white/10 transition cursor-pointer"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Bottom Info Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex items-end justify-between gap-4 pointer-events-none z-10">
            <div className="space-y-2 pointer-events-auto min-w-0 flex-1">
              {/* Channel Profile and Instant "Play All" CTA on overlay */}
              <div className="flex items-center gap-2 flex-wrap">
                <div
                  className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition"
                  onClick={() => onSelectChannel?.(currentShort.channelId)}
                  title={`Go to ${currentShortChannelName} Channel`}
                >
                  <img
                    src={currentShort.channelAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt={currentShortChannelName}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-white/80 shadow-md shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-sm shadow-sm truncate max-w-[150px]">
                        {currentShortChannelName}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Instant "Play all shorts of this channel" button on video card */}
                {!isChannelModeActive && (
                  <button
                    type="button"
                    onClick={() => handlePlayAllCurrentChannelShorts()}
                    className="px-2.5 py-1 rounded-full bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold shadow-md flex items-center gap-1 cursor-pointer transition active:scale-95"
                    title={`Play all ${currentChannelShortsCount} shorts of ${currentShortChannelName}`}
                  >
                    <Play className="w-2.5 h-2.5 fill-current" />
                    <span>Play all ({currentChannelShortsCount})</span>
                  </button>
                )}
              </div>

              {/* Short Title */}
              <p className="text-xs text-slate-100 line-clamp-2 drop-shadow-md font-medium leading-relaxed">
                {currentShort.title}
              </p>

              {/* Audio/Music Title */}
              <div className="flex items-center gap-1.5 text-[11px] text-slate-300 drop-shadow-md">
                <Music2 className="w-3 h-3 text-red-400 shrink-0" />
                <span className="truncate max-w-[180px]">{currentShort.musicTitle || 'Original Audio'}</span>
              </div>
            </div>

            {/* Right Action Sidebar inside video */}
            <div className="flex flex-col gap-3.5 items-center pointer-events-auto shrink-0 mb-1">
              {/* Like Button */}
              <button
                type="button"
                onClick={() => {
                  setIsLiked(!isLiked);
                  setLikes((prev) => (isLiked ? prev - 1 : prev + 1));
                }}
                className="flex flex-col items-center gap-1 group/btn cursor-pointer"
              >
                <div
                  className={`p-2.5 rounded-full backdrop-blur-md transition ${
                    isLiked
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                      : 'bg-black/60 text-white hover:bg-black/80'
                  }`}
                >
                  <ThumbsUp className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow-md">{likes}</span>
              </button>

              {/* Share Button */}
              <button
                type="button"
                onClick={() => {
                  try {
                    navigator.clipboard.writeText(`${window.location.origin}/?short=${currentShort.id}`);
                    showToast('Link copied to clipboard!');
                  } catch (e) {
                    showToast('Sharing short');
                  }
                }}
                className="flex flex-col items-center gap-1 cursor-pointer"
                title="Share this short"
              >
                <div className="p-2.5 rounded-full bg-black/60 backdrop-blur-md hover:bg-black/80 text-white transition">
                  <Share2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow-md">Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Up / Down Controls */}
        <div className="absolute right-4 md:right-8 lg:right-16 hidden sm:flex flex-col gap-3 z-20">
          <button
            type="button"
            onClick={handlePrev}
            className="p-3.5 bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white rounded-full shadow-2xl border border-slate-700/80 transition cursor-pointer active:scale-95"
            title="Previous Short (Up Arrow)"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="p-3.5 bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white rounded-full shadow-2xl border border-slate-700/80 transition cursor-pointer active:scale-95"
            title="Next Short (Down Arrow)"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>

        {/* QUEUE DRAWER / PLAYLIST MODAL */}
        {isQueueOpen && (
          <div className="absolute right-4 top-4 bottom-4 w-72 sm:w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl z-40 p-4 flex flex-col animate-in slide-in-from-right-4 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ListVideo className="w-4 h-4 text-red-500" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  {isChannelModeActive ? `${currentShortChannelName} Queue` : 'Shorts Queue'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsQueueOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-slate-400 py-2">
              {filteredItems.length} short{filteredItems.length === 1 ? '' : 's'} in continuous playlist.
            </p>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
              {filteredItems.map((item, idx) => {
                const isSelected = idx === currentIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsQueueOpen(false);
                    }}
                    className={`flex items-center gap-2.5 p-2 rounded-xl transition cursor-pointer ${
                      isSelected
                        ? 'bg-red-600/20 border border-red-500/50 text-white'
                        : 'hover:bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-mono font-bold text-slate-400 w-4 text-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="w-10 h-14 rounded-lg overflow-hidden bg-slate-800 shrink-0 relative">
                      <img
                        src={getVideoThumbnail(item.thumbnailUrl)}
                        onError={handleThumbnailError}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-red-600/40 flex items-center justify-center">
                          <Play className="w-3.5 h-3.5 fill-white text-white" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs truncate font-medium ${isSelected ? 'text-red-400 font-bold' : ''}`}>
                        {item.title}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {item.channelName}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
