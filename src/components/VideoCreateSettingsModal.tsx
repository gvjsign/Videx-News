import React, { useState, useRef, useEffect } from 'react';
import {
  X, Play, Pause, Volume2, VolumeX, Maximize2, Minimize2,
  RotateCcw, RotateCw, Settings, Sparkles, Tv, Check,
  Sliders, Layers, Video as VideoIcon, Upload, MapPin, Clock,
  Film, ExternalLink, CheckCircle2, ChevronRight
} from 'lucide-react';
import { Channel, Video } from '../types';

export interface VideoFrameSettings {
  aspectRatio: '16:9';
  bgColor: string;
  screenMode: 'screen1-full' | 'split-35-65';
  stationTitle: string;
  locationName: string;
  mediaUrl: string;
  mediaType: 'video' | 'image';
  overlayLiveBadge: boolean;
  overlayClock: boolean;
  durationSeconds?: number;
}

export const DEFAULT_FRAME_SETTINGS: VideoFrameSettings = {
  aspectRatio: '16:9',
  bgColor: '#0B192C',
  screenMode: 'screen1-full',
  stationTitle: 'VIDEX NEWS 24/7',
  locationName: 'Amaravati & Hyderabad',
  mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  mediaType: 'video',
  overlayLiveBadge: true,
  overlayClock: true,
};

interface VideoCreateSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
  channels?: Channel[];
  onPublishVideo?: (video: Video) => void;
  onOpenStudio?: () => void;
}

const BG_COLOR_PRESETS = [
  { name: 'Dark Blue (Standard)', hex: '#0B192C' },
  { name: 'Deep Navy', hex: '#0A192F' },
  { name: 'Royal Broadcast Blue', hex: '#1E3A8A' },
  { name: 'Midnight Deep', hex: '#040C17' },
  { name: 'Slate Indigo', hex: '#1E1B4B' },
];

export const VideoCreateSettingsModal: React.FC<VideoCreateSettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  channels = [],
  onPublishVideo,
  onOpenStudio,
}) => {
  // Load saved settings from localStorage if available
  const [frameSettings, setFrameSettings] = useState<VideoFrameSettings>(() => {
    try {
      const saved = localStorage.getItem('videx_16_9_frame_settings');
      if (saved) return { ...DEFAULT_FRAME_SETTINGS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_FRAME_SETTINGS;
  });

  const [activeTab, setActiveTab] = useState<'frame-preview' | 'appearance' | 'layout' | 'branding'>('frame-preview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Video playback controls state
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(30);
  const [volume, setVolume] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [clockDisplay, setClockDisplay] = useState<string>('06:30 AM');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Live clock simulation
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setClockDisplay(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard Escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Video playback handlers
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetTime = pos * (duration || 30);
    videoRef.current.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const skipSeconds = (delta: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    const target = Math.max(0, Math.min(duration || 30, videoRef.current.currentTime + delta));
    videoRef.current.currentTime = target;
    setCurrentTime(target);
  };

  const toggleMute = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleFullscreen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Upload custom media handler
  const handleUploadMedia = (type: 'video' | 'image') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'video' ? 'video/*' : 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      setFrameSettings(prev => ({
        ...prev,
        mediaUrl: url,
        mediaType: type,
        durationSeconds: type === 'video' ? undefined : 0,
      }));
      showToast(`🎬 New ${type} loaded into 16:9 frame preview`);
    };
    input.click();
  };

  // Save settings
  const handleSaveSettings = () => {
    try {
      const settingsToSave: VideoFrameSettings = {
        ...frameSettings,
        durationSeconds:
          frameSettings.mediaType === 'video' && Number.isFinite(duration) && duration > 0
            ? Math.round(duration)
            : frameSettings.durationSeconds,
      };
      setFrameSettings(settingsToSave);
      localStorage.setItem('videx_16_9_frame_settings', JSON.stringify(settingsToSave));
      window.dispatchEvent(new CustomEvent('videx_16_9_frame_settings_changed', { detail: settingsToSave }));
      showToast('✅ 16:9 Video Frame Settings successfully saved!');
    } catch {
      showToast('⚠️ Could not save to localStorage');
    }
  };

  // Quick Publish
  const handleQuickPublish = () => {
    const defaultChan = channels[0] || {
      id: 'chan-1',
      name: frameSettings.stationTitle || 'Videx News 24/7',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop',
    };

    if (onPublishVideo) {
      const now = Date.now();
      onPublishVideo({
        id: `v-16-9-${now}`,
        title: `${frameSettings.stationTitle} - 16:9 Live Broadcast`,
        description: `16:9 Full HD Video published from User Profile settings. Location: ${frameSettings.locationName}.`,
        thumbnailUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop',
        videoUrl: frameSettings.mediaUrl,
        channelName: defaultChan.name || 'Videx News 24/7',
        channelId: defaultChan.id || 'chan-1',
        channelAvatar: defaultChan.avatar || 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop',
        channelHandle: (defaultChan as any).handle || '@videxnews',
        channelSubscribers: (defaultChan as any).subscribers || '12.4K',
        channelVerified: true,
        views: '1 view',
        viewsCount: 1,
        likes: 0,
        commentsCount: 0,
        duration: `${Math.floor((duration || 30) / 60)}:${Math.floor((duration || 30) % 60).toString().padStart(2, '0')}`,
        durationSeconds: Math.round(duration || 30),
        uploadedAt: 'Just now',
        uploadTimestamp: now,
        category: 'Breaking News',
        tags: ['News', '16:9', 'Broadcast', 'Live'],
        isCreatedByUser: true,
        status: 'Published' as any,
      });
      showToast('🚀 Video published to channel with 16:9 frame settings!');
      setTimeout(() => {
        onClose();
      }, 1200);
    } else {
      showToast('Video created with 16:9 frame settings!');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-2 sm:p-4 overflow-y-auto animate-fade-in text-zinc-900 dark:text-zinc-100"
    >
      <div className="relative w-full max-w-5xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[96vh]">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 text-white flex items-center justify-center shadow-md shadow-red-600/30">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white tracking-tight">
                  Video Create Button Settings
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px] font-mono font-black">
                  16:9 Full HD
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Configure 16:9 video frame aspect ratio, dark blue canvas, and broadcast controls for your user profile
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveSettings}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              title="Save settings"
            >
              <Check className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save Settings</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold px-4 py-2 rounded-2xl shadow-2xl flex items-center gap-2 border border-zinc-700 dark:border-zinc-300 animate-in slide-in-from-top-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Main Workspace */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Section: 16:9 Video Screen Frame (Dark Blue Background + Controls) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-red-500" />
                  <span>16:9 Video Screen Frame Preview</span>
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  (1920 × 1080 / Aspect Ratio 16:9)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-500">Color:</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: frameSettings.bgColor }} />
                  <span>{frameSettings.bgColor}</span>
                </span>
              </div>
            </div>

            {/* The 16:9 Frame */}
            <div
              ref={containerRef}
              className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border-2 border-blue-900/60 flex flex-col justify-between group/player select-none transition-colors"
              style={{ backgroundColor: frameSettings.bgColor || '#0B192C' }}
            >
              {/* Header Graphics Overlay */}
              <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-3 sm:px-4 py-2.5 bg-gradient-to-b from-black/85 via-black/40 to-transparent pointer-events-none">
                <div className="flex items-center gap-2">
                  {frameSettings.overlayLiveBadge && (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600 text-white font-black text-[10px] sm:text-xs uppercase tracking-wider shadow-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      <span>LIVE</span>
                    </div>
                  )}
                  <div className="px-2 py-0.5 rounded bg-blue-950/90 text-blue-300 border border-blue-700/50 text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider">
                    16:9 FRAME
                  </div>
                  <span className="text-white font-bold text-xs tracking-wide drop-shadow truncate max-w-[180px] sm:max-w-[260px]">
                    {frameSettings.stationTitle}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-white text-[11px] font-bold">
                  <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15">
                    <MapPin className="w-3 h-3 text-red-500" />
                    <span>{frameSettings.locationName}</span>
                  </div>
                  {frameSettings.overlayClock && (
                    <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 font-mono">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{clockDisplay}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Main Media Content in 16:9 */}
              <div
                className="flex-1 relative flex items-center justify-center overflow-hidden cursor-pointer"
                onClick={togglePlay}
              >
                {/* Background tone base layer */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: frameSettings.bgColor }}
                />

                {frameSettings.screenMode === 'screen1-full' ? (
                  /* Screen 1 Full (16:9) */
                  <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                    {frameSettings.mediaType === 'video' ? (
                      <video
                        ref={videoRef}
                        src={frameSettings.mediaUrl}
                        autoPlay
                        loop
                        muted={isMuted}
                        playsInline
                        onTimeUpdate={() => {
                          if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
                        }}
                        onLoadedMetadata={() => {
                          if (videoRef.current && Number.isFinite(videoRef.current.duration) && videoRef.current.duration > 0) {
                            const actualDur = videoRef.current.duration;
                            setDuration(actualDur);
                            setFrameSettings((prev) => ({
                              ...prev,
                              durationSeconds: Math.round(actualDur),
                            }));
                          }
                        }}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img src={frameSettings.mediaUrl} alt="16:9 Frame" className="w-full h-full object-cover" />
                    )}
                  </div>
                ) : (
                  /* Split Screen 35:65 mode */
                  <div className="absolute inset-0 w-full h-full flex flex-row">
                    <div className="w-[35%] h-full relative border-r-2 border-blue-500 bg-[#0B192C] flex items-center justify-center overflow-hidden">
                      {frameSettings.mediaType === 'video' ? (
                        <video
                          ref={videoRef}
                          src={frameSettings.mediaUrl}
                          autoPlay
                          loop
                          muted={isMuted}
                          playsInline
                          onTimeUpdate={() => {
                            if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
                          }}
                          onLoadedMetadata={() => {
                            if (videoRef.current && Number.isFinite(videoRef.current.duration) && videoRef.current.duration > 0) {
                              const actualDur = videoRef.current.duration;
                              setDuration(actualDur);
                              setFrameSettings((prev) => ({
                                ...prev,
                                durationSeconds: Math.round(actualDur),
                              }));
                            }
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img src={frameSettings.mediaUrl} alt="Screen 1" className="w-full h-full object-cover" />
                      )}
                      <div className="absolute top-10 left-2 bg-blue-600/90 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow">
                        35% ANCHOR
                      </div>
                    </div>
                    <div className="w-[65%] h-full relative bg-zinc-950 flex flex-col items-center justify-center p-4 text-center">
                      <Tv className="w-10 h-10 text-blue-400 mb-2" />
                      <h4 className="text-sm font-bold text-white">65% Broadcast News Window</h4>
                      <p className="text-xs text-blue-200/80 max-w-sm mt-1">Split-screen layout active for 16:9 widescreen presentation.</p>
                    </div>
                  </div>
                )}

                {/* Central Play/Pause Hover Indicator */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 z-20 pointer-events-none">
                    <div className="w-14 h-14 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-xl transform scale-110">
                      <Play className="w-7 h-7 ml-1 fill-white" />
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Video Player Controls Bar */}
              <div 
                className="relative z-30 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-3 pt-6 flex flex-col gap-2 transition-opacity duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Seekbar Scrubbing Line */}
                <div
                  className="w-full h-1.5 hover:h-2.5 bg-white/20 rounded-full cursor-pointer transition-all relative flex items-center group/seek"
                  onClick={handleSeek}
                  title="Seek video timeline"
                >
                  <div
                    className="h-full bg-red-600 rounded-full relative"
                    style={{ width: `${Math.min(100, Math.max(0, (currentTime / (duration || 30)) * 100))}%` }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md opacity-0 group-hover/seek:opacity-100 transition-opacity" />
                  </div>
                </div>

                {/* Controls Bar Row */}
                <div className="flex items-center justify-between text-white text-xs">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => skipSeconds(-10, e)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      title="Rewind 10s"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => skipSeconds(10, e)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      title="Skip 10s"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>

                    {/* Volume Controls */}
                    <div className="flex items-center gap-1 group/volume">
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                        title={isMuted ? "Unmute" : "Mute"}
                      >
                        {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="w-14 sm:w-18 accent-red-600 h-1 bg-white/20 rounded-full cursor-pointer"
                        title="Adjust volume"
                      />
                    </div>

                    {/* Time readout */}
                    <div className="text-[11px] font-mono text-zinc-300 ml-1">
                      <span>{formatTime(currentTime)}</span>
                      <span className="text-zinc-500 mx-1">/</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-900/60 border border-blue-700/50 text-blue-200 hidden sm:inline">
                      16:9 Widescreen
                    </span>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    >
                      {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Settings Grid for this Button */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Setting 1: Frame Background Color */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                  Frame Background Color
                </span>
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-bold">
                  Dark Blue
                </span>
              </div>
              <div className="space-y-1.5">
                {BG_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setFrameSettings(prev => ({ ...prev, bgColor: preset.hex }))}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      frameSettings.bgColor === preset.hex
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: preset.hex }} />
                      <span>{preset.name}</span>
                    </div>
                    {frameSettings.bgColor === preset.hex && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Setting 2: Screen Mode & Aspect Ratio */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 space-y-3">
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider block">
                Screen Mode & 16:9 Layout
              </span>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setFrameSettings(prev => ({ ...prev, screenMode: 'screen1-full' }))}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    frameSettings.screenMode === 'screen1-full'
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20'
                      : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-xs">
                    <span>16:9 Full Screen (Default)</span>
                    {frameSettings.screenMode === 'screen1-full' && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">Full 1920×1080 frame utilizing the dark blue canvas.</p>
                </button>

                <button
                  type="button"
                  onClick={() => setFrameSettings(prev => ({ ...prev, screenMode: 'split-35-65' }))}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    frameSettings.screenMode === 'split-35-65'
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20'
                      : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-xs">
                    <span>16:9 Split Screen (35:65)</span>
                    {frameSettings.screenMode === 'split-35-65' && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">35% News Anchor + 65% Media Studio Window.</p>
                </button>
              </div>

              <div className="pt-1">
                <span className="text-[11px] text-zinc-500 font-medium">Aspect Ratio:</span>
                <span className="ml-1 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">16:9 (1.78:1 Widescreen)</span>
              </div>
            </div>

            {/* Setting 3: Station Branding & Media Source */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 space-y-3">
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider block">
                Station & Media Source
              </span>

              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Station Title</label>
                  <input
                    type="text"
                    value={frameSettings.stationTitle}
                    onChange={(e) => setFrameSettings(prev => ({ ...prev, stationTitle: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-bold outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Broadcast Location</label>
                  <input
                    type="text"
                    value={frameSettings.locationName}
                    onChange={(e) => setFrameSettings(prev => ({ ...prev, locationName: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-bold outline-none focus:border-blue-500"
                  />
                </div>

                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleUploadMedia('video')}
                    className="flex-1 py-1.5 px-2 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-bold text-zinc-800 dark:text-zinc-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3 text-blue-500" />
                    <span>Upload Video</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUploadMedia('image')}
                    className="flex-1 py-1.5 px-2 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-bold text-zinc-800 dark:text-zinc-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3 text-emerald-500" />
                    <span>Upload Image</span>
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Action Row */}
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="space-y-0.5 text-center sm:text-left">
              <h4 className="text-xs font-bold text-blue-950 dark:text-blue-100">
                Ready to produce with your 16:9 Frame?
              </h4>
              <p className="text-[11px] text-blue-700 dark:text-blue-300">
                Settings apply automatically whenever you click Create Video from your user profile.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {onOpenStudio && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStudio();
                  }}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Sliders className="w-3.5 h-3.5 text-purple-500" />
                  <span>Open Full Studio</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleQuickPublish}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-red-600/30 flex items-center gap-1.5 active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create & Publish 16:9 Video</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
